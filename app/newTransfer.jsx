import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRouter } from 'expo-router';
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

export default function newTransfer() {
  const { 
    saveTransfer, 
    newTransfer,
    setNewTransfer,
    accounts
} = useData();
  const amountRef = useRef(null);
  const router = useRouter();
  const navigation = useNavigation();

  useEffect(() => {
    if (amountRef.current) {
      amountRef.current.focus();
    }

    setNewTransfer(prev => ({
      ...prev,
      from_account_id: null,
      to_account_id: null,
      amount: 0,
      notes: ''
    }));
  }, []);

  useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
          <Button
          title="Save"
          onPress={() => handleSaveTransfer()}
          />
      ),
    })
  }, [newTransfer]);

  const handleKeyPress = ({ nativeEvent }) => {
    const { key } = nativeEvent;

    if (key === 'Backspace') {
      // Drop the last digit from rawCents
      setNewTransfer(prev => ({
        ...prev,
        amount: Math.floor(prev.amount / 10),
      }));
    } else if (/^[0-9]$/.test(key)) {
      // Append the new digit onto rawCents
      setNewTransfer(prev => ({
        ...prev,
        amount: prev.amount * 10 + parseInt(key, 10),
      }));
    }
  };

  const handleSaveTransfer = async () => {
    if (
        newTransfer.amount === 0 || 
        newTransfer.from_account_id === null || 
        newTransfer.to_account_id === null) {
      Alert.alert('Please fill in all fields');
      return;
    }

    if (newTransfer.from_account_id === newTransfer.to_account_id) {
      Alert.alert('Please choose different accounts');
      return;
    }
    
    await saveTransfer(newTransfer);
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
        {/* AMOUNT INPUT (big, centered) */}
        <TextInput
          ref={amountRef}
          style={styles.amountInput}
          value={(newTransfer.amount / 100).toLocaleString('en-CA', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}          
          onKeyPress={handleKeyPress}
          keyboardType="numeric"
          caretHidden={true}
        />

        {/* ACCOUNT ROW */}
        <TouchableOpacity 
          style={styles.optionRow} 
          onPress={() => {
            router.push({
              pathname: 'optionPicker',
              params: {what: 'accounts', type: 'from'}
            });
          }}>
          <View>
            <Text style={styles.label}>From Account</Text>
            <Text style={styles.valueText}>
              {newTransfer.from_account_id ? accounts.find(acc => acc.id === newTransfer.from_account_id)?.name : 'Pick an Account'}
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
              params: {what: 'accounts', type: 'to'}
            });
          }}>
          <View>
            <Text style={styles.label}>To Account</Text>
            <Text style={styles.valueText}>
              {newTransfer.to_account_id ? accounts.find(acc => acc.id === newTransfer.to_account_id)?.name : 'Pick an Account'}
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

        <TextInput 
          multiline
          placeholder='Notes'
          value={newTransfer.notes}
          onChangeText={(text) => {
            setNewTransfer(prev => ({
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
