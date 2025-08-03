import {
  StyleSheet,
  Text
} from 'react-native';


export default function Index() {
  return (
    <Text>Hello World!</Text>
  )
//   const navigation = useNavigation();
//   const router = useRouter();
//   const { date, setDate } = useData();
//   const [showFabModal, setShowFabModal] = useState(false);

//   useEffect(() => {
//   navigation.setOptions({
//     headerTitle: () => (
//       <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: '100%' }}>
//         <TouchableOpacity
//           onPress={() => {
//             const prev = new Date(date);
//             prev.setMonth(date.getMonth() - 1);
//             setDate(prev);
//           }}
//           style={{ padding: 8, flex: 1, alignItems: 'center' }}
//         >
//           <Ionicons name='chevron-back' size={24} />
//         </TouchableOpacity>

//         <Text style={{ fontSize: 18, fontWeight: '600', paddingHorizontal: 10 }}>
//           {date.toLocaleDateString('en-US', {
//             year: 'numeric',
//             month: 'long',
//           })}
//         </Text>

//         <TouchableOpacity
//           onPress={() => {
//             const next = new Date(date);
//             next.setMonth(date.getMonth() + 1);
//             setDate(next);
//           }}
//           style={{ padding: 8, flex: 1, alignItems: 'center' }}
//         >
//           <Ionicons name='chevron-forward' size={24} />
//         </TouchableOpacity>
//       </View>
//     ),
//   });
// }, [date]);


//   const openActionSheet = () => {
//     if (Platform.OS === 'ios') {
//       ActionSheetIOS.showActionSheetWithOptions(
//         {
//           options: ['Cancel', 'Add Expense', 'Add Income', 'Add Transfer'],
//           cancelButtonIndex: 0,
//         },
//         (buttonIndex) => {
//           if (buttonIndex === 1) {
//             router.push({ pathname: '/newTransaction', params: { type: 'expense' } });
//           }
//           if (buttonIndex === 2) {
//             router.push({ pathname: '/newTransaction', params: { type: 'income' } });
//           }
//           if (buttonIndex === 3) {
//             router.push('/newTransfer');
//           }
//         }
//       );
//     } else {
//       setShowFabModal(true);
//     }
//   };

//   return (
//     <View style={styles.container}>
//       <ScrollView>
//         <View style={styles.scroll}>
//           <NetWorth />
//           <PL />
//           <Expenses />
//           <Income />
//         </View>
//       </ScrollView>

//       {/* Floating Action Button */}
//       <TouchableOpacity style={styles.fab} onPress={openActionSheet}>
//         <Ionicons name="add" size={32} color="white" />
//       </TouchableOpacity>

//       {/* Modal for Android fallback */}
//       <Modal
//         animationType="slide"
//         transparent
//         visible={showFabModal}
//         onRequestClose={() => setShowFabModal(false)}
//       >
//         <Pressable style={styles.modalOverlay} onPress={() => setShowFabModal(false)}>
//           <View style={styles.modalContent}>
//             <Text style={styles.modalTitle}>Add Transaction</Text>
//             <TouchableOpacity
//               style={styles.modalButton}
//               onPress={() => {
//                 setShowFabModal(false);
//                 router.push({ pathname: '/newTransaction', params: { type: 'expense' } });
//               }}
//             >
//               <Text style={styles.modalButtonText}>Add Expense</Text>
//             </TouchableOpacity>
//             <TouchableOpacity
//               style={styles.modalButton}
//               onPress={() => {
//                 setShowFabModal(false);
//                 router.push({ pathname: '/newTransaction', params: { type: 'income' } });
//               }}
//             >
//               <Text style={styles.modalButtonText}>Add Income</Text>
//             </TouchableOpacity>
//             <TouchableOpacity
//               style={styles.modalButton}
//               onPress={() => {
//                 setShowFabModal(false);
//                 router.push('/newTransfer');
//               }}
//             >
//               <Text style={styles.modalButtonText}>Add Transfer</Text>
//             </TouchableOpacity>
//           </View>
//         </Pressable>
//       </Modal>
//     </View>
//   );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: 12,
    paddingHorizontal: 12,
  },
  scroll: {
    gap: 12,
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2563eb',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 24,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  modalButton: {
    paddingVertical: 14,
    borderBottomColor: '#eee',
    borderBottomWidth: 1,
  },
  modalButtonText: {
    fontSize: 16,
    color: '#2563eb',
    fontWeight: '500',
  },
});
