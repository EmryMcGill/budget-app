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

export default function Accounts() {
  const router = useRouter();
  const { 
    accounts, 
    deleteAccount, 
    transactions, 
    transfers 
  } = useData();
  const [balances, setBalances] = useState([]);

  useEffect(() => {
    setBalances(accounts.map(acc => {
      return {
        account: acc.id,
        balance: transactions?.filter(trans => 
                    trans.account_id === acc.id).reduce((sum, acc) => 
                      acc.type === 'expense' ? sum - parseFloat(acc.amount) : sum + parseFloat(acc.amount), 0) +
                  transfers?.filter(item => 
                    item.from_account_id === acc.id).reduce((sum, acc) => 
                      sum - parseFloat(acc.amount), 0) +
                  transfers?.filter(item => 
                    item.to_account_id === acc.id).reduce((sum, acc) => 
                      sum + parseFloat(acc.amount), 0)
      }
    }));
  }, [transactions, transfers]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    minimumFractionDigits: 2,
    }).format(amount/100);
  };

  const displayAction = (accountId, balance) => {
    const account = accounts.find(acc => acc.id === accountId);
    console.log(account)
    ActionSheetIOS.showActionSheetWithOptions(
      {
        options: ['Cancel', 'Delete', 'Edit'],
        destructiveButtonIndex: 1,
        cancelButtonIndex: 0,
      },
      async (buttonIndex) => {
        if (buttonIndex === 1) {
          await deleteAccount(accountId);
        } else if (buttonIndex === 2) {
          router.push({
            pathname: '/updateAccount',
            params: {accountId, accountName: account.name, balance }
          })
        }
      }
    )
  }

  const renderAccount = ({ item }) => {
    const balance = balances?.filter(bal => bal.account === item.id)[0]?.balance;

    return (
    <TouchableOpacity 
      style={styles.card}
      onPress={() => displayAction(item.id, balance)}
    >
      <Text style={styles.itemText}>{item.name}</Text>
      <Text
        style={[
          styles.balanceText,
          balance < 0 ? styles.negativeBalance : null,
        ]}
      >
        {formatCurrency(balance)}
      </Text>
    </TouchableOpacity>
  );
  }

  const renderFooter = () => (
    <TouchableOpacity
      style={styles.addButton}
      onPress={() => {
        router.push('/addAccount');
      }}
    >
      <Text style={styles.addButtonText}>+ Add New Account</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {accounts?.length > 0 ?
        <FlatList
          data={accounts}
          keyExtractor={(item) => item.id}
          renderItem={renderAccount}
          ListFooterComponent={renderFooter}
          contentContainerStyle={styles.listContent}
        />
      : 
        <View style={styles.noAccountsContainer}>
          <Text style={styles.itemText}>No Accounts...</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => {
              router.push('/addAccount');
            }}
          >
            <Text style={styles.addButtonText}>+ Add New Account</Text>
          </TouchableOpacity>
        </View>
      }
    </SafeAreaView>
  );
}

const CARD_PADDING = 16;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f2f2',
  },
  listContent: {
    gap: 12,
    padding: 12,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: CARD_PADDING,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    // iOS shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    // Android elevation
    elevation: 3,
  },
  itemText: {
    fontSize: 18,
    color: '#333',
    fontWeight: '500',
    flex: 1,
    flexShrink: 1,
    flexBasis: 0,
    flexWrap: 'wrap',
    marginRight: 2
  },
  balanceText: {
    fontSize: 18,
    fontWeight: '500',
    color: '#333',
  },
  negativeBalance: {
    color: '#D32F2F', // red for negative balances
  },
  addButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    paddingHorizontal: 20,
    marginTop: 16,
    borderRadius: 8,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '500',
  },
  noAccountsContainer: {
    padding: CARD_PADDING
  }
});
