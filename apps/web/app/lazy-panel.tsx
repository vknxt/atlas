import dynamic from "next/dynamic";
export const ChatPanel = dynamic(() =>
  import("./chat-panel").then((m) => m.ChatPanel),
);
