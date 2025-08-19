interface VirtualKeyboardProps {
  onLetterClick: (letter: string) => void;
  onDeleteClick: () => void;
  onEnterClick: () => void;
  letterStatuses: Record<string, 'correct' | 'present' | 'absent' | 'unused'>;
  disabled?: boolean;
}

export function VirtualKeyboard({ 
  onLetterClick, 
  onDeleteClick, 
  onEnterClick, 
  letterStatuses, 
  disabled = false 
}: VirtualKeyboardProps) {
  
  const qwertyRows = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'DELETE']
  ];

  const getKeyStyle = (letter: string) => {
    if (disabled) return "bg-muted/50 border-border text-muted-foreground cursor-not-allowed";
    
    const status = letterStatuses[letter];
    
    switch (status) {
      case 'correct':
        return "bg-green-600 border-green-500 text-white";
      case 'present':
        return "bg-yellow-600 border-yellow-500 text-white";
      case 'absent':
        return "bg-muted border-border text-muted-foreground";
      default:
        return "bg-background border-border text-foreground hover:bg-primary hover:text-primary-foreground";
    }
  };

  const getSpecialKeyStyle = (key: string) => {
    if (disabled) return "bg-muted/50 border-border text-muted-foreground cursor-not-allowed";
    
    if (key === "ENTER") {
      return "bg-primary border-primary text-primary-foreground hover:bg-primary/80";
    } else if (key === "DELETE") {
      return "bg-destructive border-destructive text-destructive-foreground hover:bg-destructive/80";
    }
    return "bg-background border-border text-foreground hover:bg-primary hover:text-primary-foreground";
  };

  const handleKeyClick = (key: string) => {
    if (disabled) return;
    
    if (key === "ENTER") {
      onEnterClick();
    } else if (key === "DELETE") {
      onDeleteClick();
    } else {
      onLetterClick(key);
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto md:hidden">
      <div className="space-y-2">
        {qwertyRows.map((row, rowIndex) => (
          <div key={rowIndex} className="flex justify-center gap-1">
            {row.map((key) => {
              const isSpecial = key === "ENTER" || key === "DELETE";
              const baseStyle = "h-12 rounded-md text-sm font-medium transition-all active:scale-95 border";
              const keyStyle = isSpecial ? getSpecialKeyStyle(key) : getKeyStyle(key);
              const widthStyle = isSpecial ? "px-3" : "w-10";
              
              return (
                <button
                  key={key}
                  className={`${baseStyle} ${keyStyle} ${widthStyle}`}
                  onClick={() => handleKeyClick(key)}
                  disabled={disabled}
                  data-testid={`key-${key.toLowerCase()}`}
                >
                  {key === "DELETE" ? "DEL" : key === "ENTER" ? "ENTER" : key}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
