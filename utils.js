export const handleKeyPress = ({ nativeEvent }) => {
    const { key } = nativeEvent;

    if (key === 'Backspace') {
      // Drop the last digit from rawCents
      setNewTransaction(prev => ({
        ...prev,
        amount: Math.floor(prev.amount / 10),
      }));
    } else if (/^[0-9]$/.test(key)) {
      // Append the new digit onto rawCents
      setNewTransaction(prev => ({
        ...prev,
        amount: prev.amount * 10 + parseInt(key, 10),
      }));
    }
  };