import express, { type Express } from "express";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from '@repo/backend-common/config';
import { middleware } from "./middleware";
import { CreateUserSchema, SigninSchema, CreateRoomSchema } from "@repo/common/types";
import { prismaClient } from "@repo/db/client";
import bcrypt from "bcrypt";
import cors from "cors";
import { metricsMiddleware, register } from "./metrics";

const allowedOrigins = (
  process.env.ALLOWED_ORIGINS || "http://localhost:3000,http://localhost:3001"
)
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);


const app: Express = express();
app.use(express.json());
app.use(metricsMiddleware);


app.get("/healthz", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.get("/readyz", async (_req, res) => {
  try {
    await prismaClient.$queryRaw`SELECT 1`;
    res.status(200).json({ status: "ready" });
  } catch {
    res.status(503).json({ status: "not ready" });
  }
});

app.get("/metrics", async (_req, res) => {
  res.set("Content-Type", register.contentType);
  res.end(await register.metrics());
});


app.use(cors({
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error("Not allowed by CORS"));
        }
    },
    credentials: true, // Allow cookies if needed
}));

app.get("/", (req, res) => {
    res.json({
        message: "Hello from doodle-deck's http-backend!"
    })
});

app.post("/signup", async (req, res) => {
    console.log("Request body:", req.body);

    const parsedData = CreateUserSchema.safeParse(req.body);

    if (!parsedData.success) {
        console.log(parsedData.error);
        return res.status(400).json({
            message: "Incorrect inputs",
        });
    }

    try {
        const hashedPassword = await bcrypt.hash(parsedData.data.password, 10);

        const user = await prismaClient.user.create({
            data: {
                username: parsedData.data.username,
                email: parsedData.data.email,
                password: hashedPassword,
                name: parsedData.data.name,
            },
        });

        console.log("Created user:", user);

        res.json({
            userId: user.id,
        });
    } catch (e) {
        console.error(e);

        res.status(500).json({
            message: "Signup failed",
        });
    }
});

app.post("/signin", async (req, res) => {
    const parsedData = SigninSchema.safeParse(req.body);

    if (!parsedData.success) {
        return res.status(400).json({
            message: "Incorrect inputs",
        });
    }

    console.log("Searching for:", parsedData.data.email);


    const user = await prismaClient.user.findFirst({
        where: {
            email: parsedData.data.email,
        },
    });

    console.log("Found user:", user);


    if (!user) {
        res.status(403).json({
            message: "Incorrect email or username"
        })
        return;
    }

    // Compare the hashed pws here
    const isPasswordCorrect = await bcrypt.compare(parsedData.data.password, user.password);
    if (!isPasswordCorrect) {
        res.status(403).json({
            message: "Incorrect Credentials"
        })
        return;
    }

    const token = jwt.sign({
        userId: user?.id
    }, JWT_SECRET);

    // Set the cookie
    res.setHeader(
        "Set-Cookie",
        `token=${token}; HttpOnly; Secure; Path=/; SameSite=Strict`,
    );

    res.status(200).json({
        username: user.name,
        userId: user.id,
        token
    });
})

app.post("/room", middleware, async (req, res) => {
    const parsedData = CreateRoomSchema.safeParse(req.body);

    if (!parsedData.success) {
        res.status(411).json({
            message: "Incorrect inputs",
        });
        return;
    }

    // @ts-ignore
    const userId = req.userId;

    try {
        const room = await prismaClient.room.create({
            data: {
                slug: parsedData.data.name,
                adminId: userId,
            },
        });

        res.json({
            roomId: room.slug,
        });
    } catch (e) {
        console.error("ROOM CREATION ERROR:", e);

        return res.status(500).json({
            message: "Room creation failed",
        });
    }
});

app.get("/chats/:roomId", async (req, res) => {
    try {
        const roomId = Number(req.params.roomId);
        console.log(req.params.roomId);
        const messages = await prismaClient.chat.findMany({
            where: {
                roomId: roomId
            },
            orderBy: {
                id: "desc"
            },
            take: 1000
        });

        res.json({
            messages
        })
    } catch (e) {
        //console.log(e);
        res.json({
            messages: []
        })
    }

})

app.get("/room/:slug", async (req, res) => {
    const slug = req.params.slug;
    const room = await prismaClient.room.findFirst({
        where: {
            slug
        }
    });

    res.json({
        room
    })
})

export default app;