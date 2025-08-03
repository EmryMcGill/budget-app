import { Stack, useRouter } from 'expo-router';
import { SQLiteDatabase, SQLiteProvider } from 'expo-sqlite';
import { Suspense } from 'react';
import {
    ActivityIndicator,
    Button
} from 'react-native';
import { DataProvider } from '../context/dataContext';

export default function Layout() {
    const router = useRouter();

    const createDbIfNeeded = async (db : SQLiteDatabase) => {
        try {
        // await db.execAsync(`DROP TABLE IF EXISTS transactions;`);
        // await db.execAsync(`DROP TABLE IF EXISTS accounts;`);
        // await db.execAsync(`DROP TABLE IF EXISTS categories;`);
        // await db.execAsync(`DROP TABLE IF EXISTS transfers;`);

        await db.execAsync('PRAGMA foreign_keys = ON;');

        console.log('Create db if needed')
        await db.execAsync(`CREATE TABLE IF NOT EXISTS accounts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT CHECK (trim(name) <> '')
            );`);

        await db.execAsync(`CREATE TABLE IF NOT EXISTS categories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT UNIQUE CHECK (trim(name) <> ''),
            type TEXT CHECK (trim(type) <> ''),
            budget NUMERIC NOT NULL
            );`); 

        await db.runAsync(`INSERT or IGNORE INTO categories (
            id,name,type,budget) VALUES (?, ?, ?, ?);`, 
            [9999,"Balance Update","income",0]);
    
        await db.execAsync(`CREATE TABLE IF NOT EXISTS transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            type TEXT NOT NULL,
            amount NUMERIC NOT NULL,
            category_id INTEGER,
            account_id INTEGER NOT NULL,
            notes TEXT,
            date TEXT CHECK (trim(date) <> ''),
            FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE,
            FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
            );`);

        await db.execAsync(`CREATE TABLE IF NOT EXISTS transfers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            amount NUMERIC NOT NULL,
            from_account_id INTEGER NOT NULL,
            to_account_id INTEGER NOT NULL,
            notes TEXT,
            date TEXT CHECK (trim(date) <> ''),
            FOREIGN KEY (from_account_id) REFERENCES accounts(id) ON DELETE CASCADE,
            FOREIGN KEY (to_account_id) REFERENCES accounts(id) ON DELETE CASCADE
            );`);

            console.log('DB init completed ✅');
        } catch (err) {
            console.error('Error creating tables:', err);
        }
    }

    return (
        <Suspense fallback={<ActivityIndicator />}>
            <SQLiteProvider databaseName="test.db" onInit={createDbIfNeeded} options={{useNewConnection: false}} useSuspense={true}>
                 <DataProvider>
                    <Stack>
                        <Stack.Screen 
                            name="(tabs)" 
                            options={{ 
                                headerShown: false,
                                title: 'Back'
                            }} 
                        />

                        <Stack.Screen
                            name="newTransaction"
                            options={{
                                title: 'New Income',
                                headerRight: () => (
                                    <Button
                                    title="Save"
                                    onPress={() => router.back()}
                                    />
                                ),
                                animation: 'slide_from_bottom',
                                animationDuration: 300
                            }}
                        />

                        <Stack.Screen
                            name="newTransfer"
                            options={{
                                title: 'New Transfer',
                                headerRight: () => (
                                    <Button
                                    title="Save"
                                    onPress={() => router.back()}
                                    />
                                ),
                                animation: 'slide_from_bottom',
                                animationDuration: 300
                            }}
                        />

                        <Stack.Screen
                            name="updateTransaction"
                            options={{
                                animation: 'slide_from_bottom',
                                animationDuration: 300
                            }}
                        />

                        <Stack.Screen
                            name="updateTransfer"
                            options={{
                                animation: 'slide_from_bottom',
                                animationDuration: 300
                            }}
                        />

                        <Stack.Screen
                            name="addAccount"
                            options={{
                                title: 'Add Account',
                                animation: 'slide_from_bottom',
                                animationDuration: 300
                            }}
                        />

                        <Stack.Screen
                            name="updateAccount"
                            options={{
                                title: 'Update Account',
                                animation: 'slide_from_bottom',
                                animationDuration: 300
                            }}
                        />

                        <Stack.Screen
                            name="addCategory"
                            options={{
                                title: 'Add Category',
                                animation: 'slide_from_bottom',
                                animationDuration: 300
                            }}
                        />

                        <Stack.Screen
                            name="updateCategory"
                            options={{
                                title: 'Update Category',
                                animation: 'slide_from_bottom',
                                animationDuration: 300
                            }}
                        />

                        <Stack.Screen
                            name="optionPicker"
                            options={{
                                animation: 'slide_from_right'
                            }}
                        />
                    </Stack>
                </DataProvider>
            </SQLiteProvider>
        </Suspense>
    );
}
