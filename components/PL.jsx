import { useData } from '@/context/dataContext';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function PL() {
  const { transactions, date } = useData();
  const [income, setIncome] = useState(0);
  const [expenses, setExpenses] = useState(0);

  // Format as Canadian dollars; adjust locale/currency as needed
  const formatter = new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    minimumFractionDigits: 2,
  });

  useEffect(() => {
    setIncome(
      transactions.filter(item => 
        item.type === 'income' && 
        item.category !== 'Balance Update' && 
        new Date(parseInt(item.date)).getFullYear() === date.getFullYear() &&
        new Date(parseInt(item.date)).getMonth() === date.getMonth()
      ).reduce((sum, acc) => sum + parseFloat(acc.amount), 0))
    setExpenses(transactions.filter(item => 
        item.type === 'expense' && 
        item.category !== 'Balance Update' && 
        new Date(parseInt(item.date)).getFullYear() === date.getFullYear() &&
        new Date(parseInt(item.date)).getMonth() === date.getMonth()
      ).reduce((sum, acc) => sum + parseFloat(acc.amount), 0))
  }, [transactions, date]);

  return (
    <View style={styles.card}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerText}>Profits / Loss</Text>
          <Text style={{fontStyle: 'italic', color: '#555'}}>
            for {date.toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long', 
            })}
          </Text>
        </View>

        {/* Values Row */}
        <View style={styles.row}>
            {/* Income */}
            <View style={styles.item}>
                <Text style={styles.label}>Income</Text>
                <Text style={styles.value}>{formatter.format(income/100)}</Text>
            </View>

            {/* Expenses */}
            <View style={styles.item}>
                <Text style={styles.label}>Expenses</Text>
                <Text style={styles.value}>{formatter.format(expenses/100)}</Text>
            </View>
        </View>

        {/* Profit / Loss */}
        <View style={styles.item}>
            <Text style={styles.label}>P / L</Text>
            <Text
            style={[
                styles.value,
                (income - expenses) > 0 ? styles.profitPositive : (income - expenses) == 0 ? '' : styles.profitNegative,
            ]}
            >
            {formatter.format((income - expenses)/100)}
            </Text>
        </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    // iOS shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    // Android elevation
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12
  },  
  headerText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 6
  },
  item: {
    alignItems: 'center',
  },
  label: {
    fontSize: 16,
    fontWeight: '400',
    color: '#555',
    marginBottom: 4,
  },
  value: {
    fontSize: 18,
    fontWeight: '500',
    color: '#111',
  },
  profitPositive: {
    color: 'green',
  },
  profitNegative: {
    color: 'red',
  },
});
