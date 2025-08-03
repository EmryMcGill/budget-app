import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Button,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';
import { useData } from '../context/dataContext';

export default function AddCategory() {
    const { mode } = useLocalSearchParams();
    const navigation = useNavigation()
    const { saveCategory } = useData();

    const amountRef = useRef(null);
    const router = useRouter();

    const [name, setName] = useState('');
    const [rawCents, setRawCents] = useState(0);

    useEffect(() => {
      console.log(mode)
      // Focus the amount field when screen opens
      if (amountRef.current) {
          amountRef.current.focus();
      }
    }, [])

    useEffect(() => {
        navigation.setOptions({
            headerRight: () => (
                <Button
                title="Save"
                onPress={() => handleSaveCategory(name, rawCents)}
                />
            ),
        })
    }, [name, rawCents]);

    const handleKeyPress = ({ nativeEvent }) => {
        const { key } = nativeEvent;

        if (key === 'Backspace') {
            // Drop the last digit from rawCents
            setRawCents((prev) => Math.floor(prev / 10));
        } else if (/^[0-9]$/.test(key)) {
            // Append the new digit onto rawCents
            setRawCents((prev) => prev * 10 + parseInt(key, 10));
        }
        // Otherwise ignore (no decimal key, etc.)
    };

    const formatted = '$' + (rawCents / 100).toLocaleString('en-CA', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

    const handleSaveCategory = async (name, amount) => {
        if (name === '') {
            Alert.alert('Please fill in all fields');
            return;
        }
        await saveCategory({name: name, budget: amount, type: mode === 'income' ? 'income' : 'expense'});
        router.back();
    }

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView 
              contentContainerStyle={styles.content}
              keyboardShouldPersistTaps="handled"
            >
            <TextInput
                ref={amountRef}
                style={styles.nameInput}
                value={name} 
                onChangeText={setName}    
                placeholder='Enter a name'
                placeholderTextColor='#999'
                returnKeyType='done'
            />  
            {mode === undefined ?
            <View style={styles.amountContainer}>
                <Text style={{
                    fontSize: 18,
                    color: '#333',
                    fontWeight: '400',
                }}
                >Budgeted Amount: </Text>
                <TextInput
                    style={styles.amountInput}
                    value={formatted}
                    onKeyPress={handleKeyPress}
                    keyboardType="numeric"
                    placeholderTextColor='#999'
                    selection={{ start: formatted.length, end: formatted.length }}
                />  
            </View>
            :''
            }
            </ScrollView>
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
  nameInput: {
    fontSize: 24,
    fontWeight: '400',
    textAlign: 'center',
    backgroundColor: '#fff',
    borderRadius: 6,
    paddingVertical: 12,
  },
  amountContainer: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    borderRadius: 6
  },
  amountInput: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    backgroundColor: '#fff',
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
});
