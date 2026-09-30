import RoomCanvas from "@/components/RoomCanvas";

export default async function CanvasPage({
  params,
}: {
  params: Promise<{
    roomid: string;
  }>;
}) {
  const { roomid } = await params;

  console.log("Room ID from URL:", roomid);

  return <RoomCanvas roomId={roomid} />;
}