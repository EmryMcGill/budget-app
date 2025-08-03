import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import {
  Alert,
  Button,
  KeyboardAvoidingView,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { useData } from '../context/dataContext';

export default function NewTransaction() {
  const { type } = useLocalSearchParams();
  const router = useRouter();
  const navigation = useNavigation();
  const amountRef = useRef(null);

  const { 
    saveTransaction, 
    newTransaction,
    setNewTransaction,
    transactions,
    categories,
    accounts
  } = useData();

  useEffect(() => {
    if (amountRef.current) {
      amountRef.current.focus();
    }

    const lastTransaction = transactions.filter(item => item.type === type && item.category_id !== 9999);
    if (lastTransaction.length > 0) {
      setNewTransaction(prev => ({
        ...prev,
        type: type,
        account_id: lastTransaction[lastTransaction.length-1].account_id,
        category_id: lastTransaction[lastTransaction.length-1].category_id,
        amount: 0,
        notes: ''
      }));
    }
    else {
      setNewTransaction(prev => ({
        ...prev,
        type: type,
        account_id: null,
        category_id: null,
        amount: 0,
        notes: ''
      }));
    }
  }, []);

  useEffect(() => {
    navigation.setOptions({
      title: type === 'income' ? 'New Income' : 'New Expense',
      headerRight: () => (
          <Button
          title="Save"
          onPress={() => handleSaveTransaction()}
          />
      ),
    })
  }, [newTransaction]);

  const handleKeyPress = ({ nativeEvent }) => {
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

  const handleSaveTransaction = async () => {
    console.log(newTransaction.amount)
    if (newTransaction.type === '' || 
      newTransaction.amount === 0 || 
      newTransaction.category === '' || 
      newTransaction.account === '') {
      Alert.alert('Please fill in all fields');
      return;
    }
    
    await saveTransaction(newTransaction);
    router.back();
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior='padding'
        keyboardVerticalOffset={80}
      >
      <ScrollView 
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {/* AMOUNT INPUT */}
        <TextInput
          ref={amountRef}
          style={styles.amountInput}
          value={(newTransaction.amount / 100).toLocaleString('en-CA', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}          
          onKeyPress={handleKeyPress}
          keyboardType="numeric"
          caretHidden={true}
        />

        {/* CATEGORY ROW */}
        <TouchableOpacity 
          style={styles.optionRow} 
          onPress={() => {
            router.push({
              pathname: 'optionPicker',
              params: {
                type: type === 'income' ? 'income' : 'expense', 
                what: 'categories'
              }
            });
          }}
        >
          <View>
            <Text style={styles.label}>Category</Text>
            <Text style={styles.valueText}>
              {newTransaction.category_id ? categories.find(cat => cat.id === newTransaction.category_id)?.name : 'Pick a Category'}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#888" />
        </TouchableOpacity>

        {/* ACCOUNT ROW */}
        <TouchableOpacity 
          style={styles.optionRow} 
          onPress={() => {
            router.push({
              pathname: 'optionPicker',
              params: {what: 'account'}
            });
          }}>
          <View>
            <Text style={styles.label}>Account</Text>
            <Text style={styles.valueText}>
              {newTransaction.account_id ? accounts.find(acc => acc.id === newTransaction.account_id)?.name : 'Pick an Account'}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#888" />
        </TouchableOpacity>

        <View
          style={{
            borderBottomColor: '#ccc',
            borderBottomWidth: 1,
          }}
        />

        {/* NOTES */}
        <TextInput 
          multiline
          placeholder='Notes'
          value={newTransaction.notes}
          onChangeText={(text) => {
            setNewTransaction(prev => ({
              ...prev,
              notes: text,
            }));
          }}
          style={styles.notes}
          placeholderTextColor='#999'
        />

      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f2f2',
  },
  content: {
    padding: 16,
    gap: 12,
  },
  amountInput: {
    fontSize: 32,
    fontWeight: '600',
    textAlign: 'center',
    backgroundColor: '#fff',
    borderRadius: 6,
    paddingVertical: 12,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 18,
    // subtle shadow (iOS)
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    // elevation (Android)
    elevation: 2,
  },
  label: {
    fontSize: 18,
    color: '#333',
    fontWeight: '500',
  },
  valueText: {
    fontSize: 18,
    color: '#555',
    marginTop: 4,
    fontWeight: '400',
  },
  dateText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  notes: {
    fontSize: 18,
    color: '#555',
    marginTop: 4,
    fontWeight: '400',
    padding: 0,
  }
});
