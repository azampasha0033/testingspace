import React from "react";

interface MessageTicksProps {
  ack?: number;
}

export const MessageTicks: React.FC<MessageTicksProps> = ({ ack }) => {
  switch (ack) {
    case 0:
      return <span className="text-muted-foreground"></span>; // pending
    case 1:
      return <span className="text-muted-foreground">✓</span>; // sent
    case 2:
      return <span className="text-muted-foreground">✓✓</span>; // delivered
    case 3:
      return <span className="text-blue-500">✓✓</span>; // read
    case 4:
      return <span className="text-blue-500">✓✓▶</span>; // played (voice)
    default:
      return null;
  }
};
