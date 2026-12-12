import "./tracing";
import app from ".";

const PORT = Number(process.env.PORT) || 4001;
app.listen(PORT, () => {
  console.log(`http-backend listening on port ${PORT}`);
});