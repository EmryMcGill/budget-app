// app/accounts.js
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActionSheetIOS,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { useData } from '../../context/dataContext';

export default function Transactions() {
  const { 
    transactions, 
    transfers,
    categories,
    accounts,
    deleteTransaction,
    deleteTransfer
  } = useData();
  const [dates, setDates] = useState([]);
  const combined = [...transactions, ...transfers];
  const router = useRouter();

  useEffect(() => {
    console.log(combined)
    setDates(Array.from(new Set(combined?.map(item => {
      const dt = new Date(Number(item.date));
      dt.setHours(0,0,0,0);
      return dt.getTime();
    }))));
  }, [transactions, transfers]);

  const displayAction = (item) => {
    ActionSheetIOS.showActionSheetWithOptions(
      {
        options: ['Cancel', 'Delete', 'Edit'],
        destructiveButtonIndex: 1,
        cancelButtonIndex: 0,
      },
      async (buttonIndex) => {
        if (buttonIndex === 1) {
          if (item.type !== undefined) await deleteTransaction(item.id);
          else await deleteTransfer(item.id);
        } else if (buttonIndex === 2) {
          if (item.type !== undefined) router.push({
            pathname: '/updateTransaction',
            params: {
              type: item.type,
              amount: item.amount,
              accountId: item.account_id,
              categoryId: item.category_id,
              notes: item.notes,
              tId: item.id
            }
          });
          else router.push({
            pathname: '/updateTransfer',
            params: {
              amount: item.amount,
              fromAccountId: item.from_account_id,
              toAccountId: item.to_account_id,
              notes: item.notes,
              tId: item.id
            }
          });
        }
      }
    )
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: 'CAD',
      minimumFractionDigits: 2,
    }).format(amount / 100);
  };

  const renderDate = ({ item }) => {
    const date = new Date(parseInt(item, 10));
    return (
      <>
        <Text style={styles.date}>
          {date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          })}
        </Text>
        <FlatList
          data={combined.sort((a, b) => Number(b.date) - Number(a.date)).filter(trans => {
            const dt = new Date(Number(trans.date));
            dt.setHours(0,0,0,0);
            return dt.getTime() === item;
          })}
          keyExtractor={(_, index) => index.toString()}
          renderItem={renderAccount}
          contentContainerStyle={styles.listContent}
        />
      </>
    );
  };

  const renderAccount = ({ item }) => {
    if (item.type !== undefined) {
      return (
        <TouchableOpacity style={styles.card} onPress={() => displayAction(item)}>
          <View style={styles.leftContainer}>
            <Text style={styles.itemText}>{categories.find(cat => cat.id === item.category_id)?.name}</Text>
            {(item.notes !== '' && item.notes !== null) ? (
              <Text style={styles.notesText}>
                {accounts.find(acc => acc.id === item.account_id)?.name} • {item.notes}
              </Text>
            ) : (
              <Text style={styles.notesText}>{accounts.find(acc => acc.id === item.account_id)?.name}</Text>
            )}
          </View>
          <Text style={styles.balanceText}>
            {item.type === 'expense' ? '-' : '+'}
            {formatCurrency(item.amount)}
          </Text>
        </TouchableOpacity>
      );
    } else {
      return (
        <TouchableOpacity style={styles.card} onPress={() => displayAction(item)}>
          <View style={styles.leftContainer}>
            <Text style={styles.itemText}>Account Transfer</Text>
            <Text style={styles.notesText}>
              {accounts.find(acc => acc.id === item.from_account_id)?.name} to {accounts.find(acc => acc.id === item.to_account_id)?.name}
            </Text>
          </View>
          <Text style={styles.balanceText}>
            {formatCurrency(item.amount)}
          </Text>
        </TouchableOpacity>
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={dates.sort((a, b) => b - a)}
        keyExtractor={item => item}
        renderItem={renderDate}
        contentContainerStyle={styles.listContent}
      />
    </SafeAreaView>
  );
}

const CARD_PADDING = 16;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f2f2',
  },
  date: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
    margin: 10,
  },
  listContent: {
    paddingBottom: 20,
  },
  card: {
    backgroundColor: '#fff',
    padding: CARD_PADDING,
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    borderColor: '#eee',
    borderBottomWidth: 2,
  },
  leftContainer: {
    flex: 1,
    marginRight: 12,
    flexShrink: 1,
    flexBasis: 0
  },
  itemText: {
    fontSize: 18,
    color: '#333',
    fontWeight: '500',
  },
  notesText: {
    fontSize: 16,
    color: '#555',
    marginTop: 2,
    flexWrap: 'wrap',
  },
  balanceText: {
    fontSize: 18,
    fontWeight: '500',
    color: '#333',
    textAlign: 'right',
    flexShrink: 0,
  },
});
