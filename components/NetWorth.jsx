import { useData } from '@/context/dataContext';
import React, { useEffect, useState } from 'react';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';


export default function NetWorth() {
  const { transactions } = useData();
  const [expenses, setExpenses] = useState([]);
  const [income, setIncome] = useState([]);
  const [netWorth, setNetWorth] = useState(0);
  const [chartData, setChartData] = useState([]);
  const screenWidth = Dimensions.get('window').width;
  const [timeRange, setTimeRange] = useState('1M');
  const [isPointerActive, setIsPointerActive] = useState(true);
  const [toggleChart, setToggleChart] = useState(false);

  useEffect(() => {
    // get the expenses and income from transactions
    const expenses = transactions.filter(trans => trans.type === 'expense');
    const income = transactions.filter(trans => trans.type === 'income');
    setExpenses(expenses);
    setIncome(income);

    // calculate net worth
    setNetWorth(income.reduce((sum, trans) => sum + trans.amount, 0) - expenses.reduce((sum, trans) => sum + trans.amount, 0));
    const firstTransDate = new Date(Number(transactions[0]?.date));
    firstTransDate.setHours(0, 0, 0, 0);
    const startDate = getStartDate(timeRange);
    
    const endDate = new Date();
    endDate.setHours(0, 0, 0, 0);

    const chartData = [];
    let runningTotal = 0;

    const startOfLoop = Math.min(firstTransDate, startDate);

    // loop over every day from the first transaction date to today
    for(let d = new Date(startOfLoop); d <= endDate; d.setDate(d.getDate() + 1)) {
      // get all transactions for that day
      const dailyTransactions = transactions.filter(trans => {
        const transDate = new Date(Number(trans.date));
        transDate.setHours(0, 0, 0, 0);
        return transDate.getTime() === d.getTime();
      });
      // calculate the running total for that day
      runningTotal += dailyTransactions.reduce((sum, trans) => {
        return trans.type === 'income' ? sum + trans.amount : sum - trans.amount;
      }, 0);
      if (d < startDate) continue; // skip days before the start date
      chartData.push({ date: d.toISOString().split('T')[0], value: runningTotal / 100 });
    }
    setChartData(chartData);
  }, [transactions, timeRange]);

  const getStartDate = (range) => {
    const firstTransDate = new Date(Number(transactions[0]?.date));
    firstTransDate.setHours(0, 0, 0, 0);

    let startDate = new Date();
    startDate.setHours(0, 0, 0, 0);
    switch (range) {
      case '1M':
        startDate.setMonth(startDate.getMonth() - 1);
        break;
      case '3M':
        startDate.setMonth(startDate.getMonth() - 3);
        break;
      case '1Y':
        startDate.setFullYear(startDate.getFullYear() - 1);
        break;
      case 'MAX':
        startDate = firstTransDate;
        break;
      default:
        startDate = firstTransDate;
        break;
    }
    return startDate;
  }

  const handleTimeRangeChange = (range) => {
    setTimeRange(range);
  }

  // Format as Canadian dollars; adjust locale/currency if needed
  const formatter = new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    minimumFractionDigits: 2,
  });

  const formattedValue = formatter.format(netWorth/100);
  const ranges = ['1M', '3M', '1Y', 'MAX'];

  return (
    <View style={styles.card}>
      <TouchableOpacity 
      onPress={() => {
        setToggleChart(prev => !prev)
      }}
      style={styles.clicker}
      >
        {/* Header */}
        <Text style={styles.headerText}>Net Worth</Text>

        {/* Value */}
        <Text style={styles.valueText}>{formattedValue}</Text>
      </TouchableOpacity>
      
      {toggleChart &&
      <LineChart
        data={chartData}
        pointerConfig={{
          radius: 4,
          pointerColor: '#3498db',
          showPointerStrip: true,
          pointerStripColor: '#888',
          pointerStripWidth: 2,
          pointerComponent: (item, index) => {
            if (isPointerActive) setNetWorth(item?.value * 100);
          },
          onTouchStart: () => {
            setIsPointerActive(true);
          },
          onTouchEnd: () => {
            setNetWorth(transactions.reduce((sum, trans) => trans.type === 'expense' ? sum - trans.amount : sum + trans.amount, 0));
            setIsPointerActive(false);
          },
          activatePointersInstantlyOnTouch: true,
          resetPointerIndexOnRelease: true,
        }}
        hideRules={true}
        showVerticalLines={false}
        showYAxisText={false}
        showXAxisLabels={false}
        xAxisLabelTextStyle={{ display: 'none' }}
        yAxisLabelWidth={0}
        rulesLength={0}
        hideAxesAndRules={true}
        width={screenWidth - 48}
        initialSpacing={0}
        spacing={(screenWidth-48) / chartData.length}
        hideDataPoints={true}
        thickness={4}
        areaChart           // turn on the filled area
        gradientColor={{    // your two endpoints
          start: '#4facfe', 
          end:   'rgba(79,109,122,0.1)'
        }}
      />
      }
      {toggleChart &&
      <View style={styles.buttonContainer}>
        {ranges.map(range => (
          <TouchableOpacity
            key={range}
            style={[
              styles.rangeButton,
              timeRange === range && styles.activeButton,
            ]}
            onPress={() => handleTimeRangeChange(range)}
          >
            <Text style={[
              styles.rangeText,
              timeRange === range && styles.activeText,
            ]}>
              {range}
            </Text>
          </TouchableOpacity>
        ))}
      </View>}
    </View>
  );
}

const CARD_PADDING = 12;

const styles = StyleSheet.create({
  card: {
    marginTop: 12,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: CARD_PADDING,
    // iOS shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    // Android elevation
    elevation: 3,
    alignItems: 'center',
  },
  clicker: {
    width: '100%'
  },  
  headerText: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
    width: '100%'
  },
  valueText: {
    fontSize: 28,
    fontWeight: '500',
    color: '#111',
    width: '100%'
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    width: '100%',
  },
  rangeButton: {
    flex: 1,
    paddingVertical: 8,
    marginHorizontal: 4,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
  },
  activeButton: {
    backgroundColor: '#3498db',
  },
  rangeText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#555',
  },
  activeText: {
    color: '#fff',
  },
});
