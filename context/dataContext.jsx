import { useSQLiteContext } from 'expo-sqlite';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

const DataContext = createContext(null);

export const DataProvider = ({ children }) => {
  const db = useSQLiteContext();
  const [dbReady, setDbReady] = useState(false);
  const [date, setDate] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [newAccountType, setNewAccountType] = useState('');
  const [newTransaction, setNewTransaction] = useState({
    type: '', amount: 0, category_id: null, account_id: null, notes: '',
  });
  const [newTransfer, setNewTransfer] = useState({
    from_account_id: null, to_account_id: null, amount: 0, notes: ''
  });
  const [accounts, setAccounts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [transfers, setTransfers] = useState([]);

  // Helpers
  const safeQuery = useCallback(async (fn, label) => {
    if (!dbReady) {
      console.log(`Skipping ${label} - DB not ready`);
      return;
    }
    try {
      await fn();
    } catch (err) {
      console.log(`error during ${label}`, err);
    }
  }, [dbReady]);

  // ACCOUNTS
  const fetchAccounts = useCallback(async () => {
    if (!dbReady) return;
    try {
      const res = await db.getAllAsync('SELECT * FROM accounts');
      setAccounts(res);
    } catch (err) {
      console.log('Error fetching accounts:', err);
    }
  }, [db, dbReady]);

  const saveAccount = async (accountRequest) => {
    if (!dbReady) return;
    try {
      const res = await db.runAsync(`INSERT INTO accounts (name) VALUES (?);`, [accountRequest.name]);
      const newAccId = res.lastInsertRowId;
      await saveTransaction({
        type: 'income', amount: accountRequest.balance, category_id: 9999, account_id: newAccId
      });
      await fetchAccounts();
      await fetchTransactions();
    } catch (err) {
      console.log('err saving account', err);
    }
  };

  const updateAccount = async (id, name, balanceChange) => {
    if (!dbReady) return;
    try {
      await db.runAsync(`UPDATE accounts SET name = ? WHERE id = ?`, [name, id]);
      await saveTransaction({
        type: balanceChange < 0 ? 'expense' : 'income',
        amount: Math.abs(balanceChange), category_id: 9999, account_id: id
      });
      await fetchAccounts();
      await fetchTransactions();
    } catch (err) {
      console.log('err updating account', err);
    }
  };

  const deleteAccount = async (accountId) => safeQuery(async () => {
    await db.runAsync(`DELETE FROM accounts WHERE id = ?;`, [accountId]);
    await fetchAccounts();
    await fetchTransactions();
  }, 'deleteAccount');

  // CATEGORIES
  const fetchCategories = useCallback(async () => {
    if (!dbReady) return;
    try {
      const res = await db.getAllAsync('SELECT * FROM categories');
      setCategories(res);
    } catch (err) {
      console.log('Error fetching categories:', err);
    }
  }, [db, dbReady]);

  const getCategory = async (id) => {
    if (!dbReady) return null;
    try {
      const category = await db.getAllAsync('SELECT * FROM categories WHERE id = ?', [id]);
      return category[0];
    } catch (err) {
      console.log('Error fetching category', err);
      return null;
    }
  };

  const saveCategory = async (catRequest) => safeQuery(async () => {
    await db.runAsync(`INSERT INTO categories (name, budget, type) VALUES (?, ?, ?);`, [catRequest.name, catRequest.budget, catRequest.type]);
    await fetchCategories();
  }, 'saveCategory');

  const updateCategory = async (id, name, budget) => safeQuery(async () => {
    await db.runAsync(`UPDATE categories SET name = ?, budget = ? WHERE id = ?`, [name, budget, id]);
    await fetchCategories();
  }, 'updateCategory');

  const deleteCategory = async (id) => safeQuery(async () => {
    await db.runAsync(`DELETE FROM categories WHERE id = ?;`, [id]);
    await fetchCategories();
    await fetchTransactions();
  }, 'deleteCategory');

  // TRANSACTIONS
  const fetchTransactions = useCallback(async () => {
    if (!dbReady) return;
    try {
      const res = await db.getAllAsync('SELECT * FROM transactions');
      setTransactions(res);
    } catch (err) {
      console.log('Error fetching transactions:', err);
    }
  }, [db, dbReady]);

  const saveTransaction = async (transRequest) => safeQuery(async () => {
    const dt = new Date().getTime();
    await db.runAsync(`INSERT INTO transactions (type, amount, category_id, account_id, notes, date) VALUES (?, ?, ?, ?, ?, ?);`,
      [transRequest.type, transRequest.amount, transRequest.category_id, transRequest.account_id, transRequest.notes, dt]);
    await fetchTransactions();
  }, 'saveTransaction');

  const updateTransaction = async (transRequest, id) => safeQuery(async () => {
    await db.runAsync(`UPDATE transactions SET amount = ?, category_id = ?, account_id = ?, notes = ? WHERE id = ?`,
      [transRequest.amount, transRequest.category_id, transRequest.account_id, transRequest.notes, id]);
    await fetchTransactions();
  }, 'updateTransaction');

  const deleteTransaction = async (id) => safeQuery(async () => {
    await db.runAsync(`DELETE FROM transactions WHERE id = ?;`, [id]);
    await fetchTransactions();
  }, 'deleteTransaction');

  // TRANSFERS
  const fetchTransfers = useCallback(async () => {
    if (!dbReady) return;
    try {
      const res = await db.getAllAsync('SELECT * FROM transfers');
      setTransfers(res);
    } catch (err) {
      console.log('Error fetching transfers:', err);
    }
  }, [db, dbReady]);

  const saveTransfer = async (transRequest) => safeQuery(async () => {
    const dt = new Date().getTime();
    await db.runAsync(`INSERT INTO transfers (amount, from_account_id, to_account_id, notes, date) VALUES (?, ?, ?, ?, ?);`,
      [transRequest.amount, transRequest.from_account_id, transRequest.to_account_id, transRequest.notes, dt]);
    await fetchTransfers();
  }, 'saveTransfer');

  const deleteTransfer = async (id) => safeQuery(async () => {
    await db.runAsync(`DELETE FROM transfers WHERE id = ?;`, [id]);
    await fetchTransfers();
  }, 'deleteTransfer');

  const updateTransfer = async (transRequest, id) => safeQuery(async () => {
    await db.runAsync(`UPDATE transfers SET amount = ?, from_account_id = ?, to_account_id = ?, notes = ? WHERE id = ?`,
      [transRequest.amount, transRequest.from_account_id, transRequest.to_account_id, transRequest.notes, id]);
    await fetchTransfers();
  }, 'updateTransfer');

  // Database initialization check
  useEffect(() => {
    let tries = 0;
    const maxTries = 10; // Increased from 5
    const checkDb = async () => {
      try {
        // Test database connection
        await db.getAllAsync('SELECT 1');
        console.log('DB ready ✅');
        setDbReady(true);
      } catch (err) {
        console.error('DB not ready ❌', err);
        if (++tries < maxTries) {
          setTimeout(checkDb, 500); // Reduced from 1000ms
        } else {
          console.error('Failed to initialize database after', maxTries, 'attempts');
        }
      }
    };
    
    // Small delay to ensure SQLiteProvider is fully initialized
    setTimeout(checkDb, 100);
  }, [db]);

  // Fetch initial data when database is ready
  useEffect(() => {
    if (dbReady) {
      console.log('Fetching initial data...');
      Promise.all([
        fetchAccounts(),
        fetchCategories(), 
        fetchTransactions(),
        fetchTransfers()
      ]).then(() => {
        console.log('Initial data loaded ✅');
      }).catch(err => {
        console.error('Error loading initial data:', err);
      });
    }
  }, [dbReady, fetchAccounts, fetchCategories, fetchTransactions, fetchTransfers]);

  const value = useMemo(() => ({
    dbReady, // Add this so components can check if DB is ready
    newTransaction, setNewTransaction,
    newTransfer, setNewTransfer,
    date, setDate,
    accounts, newAccountType, setNewAccountType,
    saveAccount, deleteAccount, updateAccount,
    fetchCategories, getCategory, saveCategory, updateCategory, deleteCategory, categories,
    transactions, saveTransaction, updateTransaction, deleteTransaction,
    transfers, saveTransfer, deleteTransfer, updateTransfer
  }), [
    dbReady,
    newTransaction, newTransfer, date, accounts, newAccountType,
    saveAccount, deleteAccount, updateAccount,
    fetchCategories, getCategory, saveCategory, updateCategory, deleteCategory, categories,
    transactions, saveTransaction, updateTransaction, deleteTransaction,
    transfers, saveTransfer, deleteTransfer, updateTransfer
  ]);

  // Show loading while database is initializing
  if (!dbReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};