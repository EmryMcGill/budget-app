import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import { useEffect } from 'react';
import {
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity
} from 'react-native';
import { useData } from '../context/dataContext';

export default function OptionPicker() {
  // what: what items to display
  // type: income vs expense || from vs to
  const { type, what } = useLocalSearchParams();
  const router = useRouter();
  const navigation = useNavigation();
  const { 
    categories, 
    accounts, 
    setNewTransaction,
    setNewTransfer,
  } = useData();

  useEffect(() => {
      navigation.setOptions({
        title: what === 'categories' ? 'Pick a Category' : 'Pick an Account',
      })
    }, []);

  const data = what === 'categories' ? 
    categories?.filter(item => item.type === type && item.id !== 9999) : accounts;

  const pickItem = (item) => {
    if (what === 'categories') setNewTransaction(prev => ({
      ...prev,
      category_id: item.id,
    }));
    else if (what === 'accounts' && type === 'from') setNewTransfer(prev => ({
      ...prev,
      from_account_id: item.id,
    }));
    else if (what === 'accounts' && type === 'to') setNewTransfer(prev => ({
      ...prev,
      to_account_id: item.id,
    }));
    else setNewTransaction(prev => ({
      ...prev,
      account_id: item.id,
    }));
    router.back();
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          return (
            <TouchableOpacity 
              style={styles.row} 
              onPress={() => pickItem(item)}>
              <Text style={styles.itemText}>{item.name}</Text>
            </TouchableOpacity>
          );
        }}
        ListFooterComponent={() => {
          if (type === 'income') return (
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => {
              router.push({
                pathname: '/addCategory',
                params: {mode: 'income'}
              });
            }}
          >
            <Text style={styles.addButtonText}>+ Add New Category</Text>
          </TouchableOpacity>
        )
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f2f2',
  },
  row: {
    backgroundColor: '#fff',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderTopWidth: 0,
    borderColor: '#eee',
    borderTopWidth: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  itemText: {
    fontSize: 18,
    color: '#333',
  },
  selectedRow: {
    backgroundColor: '#e6f7ff',
  },
  selectedText: {
    fontWeight: '600',
    color: '#007AFF',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  modal: {
    backgroundColor: '#fff',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  addButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    paddingHorizontal: 20,
    marginTop: 16,
    marginHorizontal: 12,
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
  }
});
