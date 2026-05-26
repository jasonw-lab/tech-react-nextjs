import { ChatPanel } from "./ChatPanel";
import { ChatResultList } from "./ChatResultList";

export function ChatSearchTab() {
  return (
    <div className="grid h-[calc(100vh-12rem)] gap-0 lg:grid-cols-[24rem_minmax(0,1fr)]">
      {/* チャットパネル（左側/上部） */}
      <div className="min-h-0 border-r border-gray-100 bg-white lg:h-full">
        <ChatPanel />
      </div>

      {/* 検索結果エリア（右側/下部） */}
      <div className="min-h-0 overflow-y-auto bg-gray-50 p-5 lg:h-full">
        <ChatResultList />
      </div>
    </div>
  );
}
