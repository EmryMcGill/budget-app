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

export default function Budget() {
  const router = useRouter();
  const { 
    categories,
    deleteCategory,
    transactions,
    date
  } = useData();
  const [amount, setAmount] = useState();
  const [width, setWidth] = useState();
  const [budget, setBudget] = useState();

  useEffect(() => {
    setAmount(categories?.filter(cat => cat.id !== 9999 && cat.type !== 'income').reduce((sum, category) => {
      return sum + (category.budget || 0) - transactions
      .filter(trans => 
        trans.category_id === category.id &&
        new Date(parseInt(trans.date)).getFullYear() === date.getFullYear() &&
        new Date(parseInt(trans.date)).getMonth() === date.getMonth()
      )
      .reduce((sum, acc) => sum + parseFloat(acc.amount), 0);
    }, 0));
    setBudget(categories?.filter(cat => cat.id !== 9999 && cat.type !== 'income').reduce((sum, category) => sum + (category.budget || 0), 0));
    setWidth(100 - (amount / budget * 100))
  }, [transactions, categories]);


  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    minimumFractionDigits: 2,
    }).format(amount/100);
  };

  const displayAction = (catId, catName, catBudget) => {
    ActionSheetIOS.showActionSheetWithOptions(
      {
        options: ['Cancel', 'Delete', 'Edit'],
        destructiveButtonIndex: 1,
        cancelButtonIndex: 0,
      },
      async (buttonIndex) => {
        if (buttonIndex === 1) {
          await deleteCategory(catId);
        } else if (buttonIndex === 2) {
          router.push({
            pathname: '/updateCategory',
            params: {catId, catName, catBudget}
          })
        }
      }
    )
  }

  const renderCategories = ({ item }) => {
    const amount = transactions
      .filter(trans => 
        trans.category_id === item.id &&
        new Date(parseInt(trans.date)).getFullYear() === date.getFullYear() &&
        new Date(parseInt(trans.date)).getMonth() === date.getMonth()
      )
      .reduce((sum, acc) => sum + parseFloat(acc.amount), 0);
    const width = 100 - (amount / item.budget * 100);

    return (
    <TouchableOpacity 
      style={styles.card}
      onPress={() => displayAction(item.id, item.name, item.budget)}
    >
      <View style={[styles.cardProgress, {width: `${width}%`}]}></View>
      <View style={styles.cardContent}>
        <Text style={styles.itemText}>{item.name}</Text>
        <Text
          style={styles.balanceText}
        >
          {formatCurrency(item.budget - amount)}
        </Text>
      </View>
    </TouchableOpacity>
  );
  }

  const renderFooter = () => (
    <TouchableOpacity
    style={styles.addButton}
    onPress={() => {
      router.push('/addCategory');
    }}
    >
      <Text style={styles.addButtonText}>+ Add New Category</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.barOuter}>
        <View style={[styles.barInner, { width: `${(amount / budget * 100)}%` }]}>
          <Text style={styles.balanceText}>{formatCurrency(amount)}</Text>
        </View>
      </View>
      {categories?.length > 1 ?
        <FlatList
          data={categories?.filter(cat => cat.id !== 9999 && cat.type !== 'income')}
          keyExtractor={(item) => item.id}
          renderItem={renderCategories}
          ListFooterComponent={renderFooter}
          contentContainerStyle={styles.listContent}
        />        
      : 
        <View style={styles.noAccountsContainer}>
          <Text style={styles.itemText}>No Categories...</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => {
              router.push('/addCategory');
            }}
          >
            <Text style={styles.addButtonText}>+ Add New Category</Text>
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
    // iOS shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    // Android elevation
    elevation: 3,
    overflow: 'hidden',
  },
  cardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: CARD_PADDING,
  },
  cardProgress: {
    backgroundColor: '#3cec4760',
    position: 'absolute',
    height: '100%',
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
    marginTop: 12,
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
  },
  barOuter: {
    width: 'full',
    borderWidth: 2,
    borderRadius: 8,
    borderColor: '#3cec4760',
    backgroundColor: '#e8e8e8',
    overflow: 'hidden',
    margin: 12,
    marginBottom: 0
  },
  barInner: {
    borderRadius: 6,
    borderTopRightRadius: 0,
    borderBottomRightRadius: 0,
    backgroundColor: '#3cec4760',
    padding: 6
  },
});
