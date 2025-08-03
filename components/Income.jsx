import { useData } from '@/context/dataContext';
import { useEffect, useState } from 'react';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { PieChart } from 'react-native-gifted-charts';

export default function Income() {
  const { transactions, date, categories } = useData();
  const [filteredCategories, setFilteredCategories] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [showChart, setShowChart] = useState(false);
  const screenWidth = Dimensions.get('window').width;

  useEffect(() => {
    if (!transactions || !categories) return;

    const catIds = transactions
      .filter(t =>
        t.type === 'income' &&
        t.category_id !== 9999 &&
        new Date(+t.date).getFullYear() === date.getFullYear() &&
        new Date(+t.date).getMonth() === date.getMonth()
      )
      .map(t => t.category_id);
    const uniqueCatIds = Array.from(new Set(catIds));
    setFilteredCategories(uniqueCatIds);

    const lookup = categories.reduce((acc, c) => ({ ...acc, [c.id]: c.name }), {});
    const COLORS = [
      '#4facfe', '#43e97b', '#fa709a', '#fddb92', '#ff6b6b', '#6b5b95',
      '#f7b733', '#3f51b5', '#00bcd4', '#ff9800', '#8bc34a', '#ff4081'
    ];

    const raw = uniqueCatIds.map((catId, idx) => {
      const amount = transactions
        .filter(t =>
          t.category_id === catId &&
          new Date(+t.date).getFullYear() === date.getFullYear() &&
          new Date(+t.date).getMonth() === date.getMonth()
        )
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);

      const hue = Math.round((idx * 360) / uniqueCatIds.length);
      const color = `hsl(${hue}, 70%, 50%)`;

      return {
        id: catId,
        value: amount,
        name: lookup[catId] || `Cat ${catId}`,
        color: COLORS[idx % COLORS.length] || color,
      };
    });

    const total = raw.reduce((sum, s) => sum + s.value, 0);
    const formatted = raw.map(slice => ({
      ...slice,
      percent: ((slice.value / total) * 100).toFixed(1),
      label: `${slice.name}\n${((slice.value / total) * 100).toFixed(1)}%`,
    }));

    setChartData(formatted);
  }, [transactions, date, categories]);

  const formatter = new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    minimumFractionDigits: 2,
  });

  return (
    <View style={styles.card}>
      <TouchableOpacity onPress={() => setShowChart(prev => !prev)}>
        <View style={styles.header}>
          <Text style={styles.headerText}>Income</Text>
          <Text style={{ fontStyle: 'italic', color: '#555' }}>
            for {date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' })}
          </Text>
        </View>

        {filteredCategories.length > 0 ? (
          filteredCategories.map(catId => {
            const slice = chartData.find(s => s.id === catId);
            return (
              <View key={catId} style={styles.row}>
                <Text style={styles.category}>{slice?.name}</Text>
                <Text style={styles.amount}>{formatter.format((slice?.value || 0) / 100)}</Text>
              </View>
            );
          })
        ) : (
          <Text style={styles.noData}>No Income</Text>
        )}
      </TouchableOpacity>

      {showChart && (
        <>
          <View style={styles.chartContainer}>
            <PieChart
              data={chartData}
              radius={(screenWidth - 48) / 2}
              showText
              textColor="white"
              textSize={14}
              labelPosition="inside"
            />
          </View>
          <View style={styles.legendContainer}>
            {chartData.map(slice => (
              <View key={slice.id} style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: slice.color }]} />
                <Text style={styles.legendLabel}>
                  {slice.name}: {slice.percent}%
                </Text>
              </View>
            ))}
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 90,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  headerText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomColor: '#eee',
    borderBottomWidth: 1,
  },
  category: {
    fontSize: 16,
    color: '#555',
  },
  amount: {
    fontSize: 16,
    fontWeight: '500',
  },
  noData: {
    fontSize: 16,
    color: '#555',
    textAlign: 'center',
    padding: 20,
  },
  chartContainer: {
    alignItems: 'center',
    marginVertical: 16,
  },
  legendContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: 4,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 4,
  },
  legendLabel: {
    fontSize: 14,
    color: '#555',
  },
});
