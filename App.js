import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, FlatList, TextInput, ActivityIndicator, SafeAreaView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@save_search';

export default function App() {
  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState([]);
  const [filteredPosts, setFilteredPosts] = useState([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState(null);

  // Fetch posts from API
  const fetchPosts = async () => {
    try {
      setError(null);
      const response = await fetch('https://jsonplaceholder.typicode.com/posts');
      if (!response.ok) throw new Error();
      const data = await response.json();
      setPosts(data);
      applyFilter(search, data);
    } catch (err) {
      setError('Unable to fetch posts. Check your network connection.');
    } finally {
      setLoading(false);
    }
  };

  // Run on startup
  useEffect(() => {
    const initialize = async () => {
      const savedSearch = await AsyncStorage.getItem(STORAGE_KEY);
      if (savedSearch) setSearch(savedSearch);
      fetchPosts();
    };
    initialize();
  }, []);

  // Update search and save to storage
  const handleSearch = async (text) => {
    setSearch(text);
    applyFilter(text, posts);
    await AsyncStorage.setItem(STORAGE_KEY, text);
  };

  const applyFilter = (text, allPosts) => {
    const filtered = allPosts.filter(post => 
      post.title.toLowerCase().includes(text.toLowerCase())
    );
    setFilteredPosts(filtered);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Post Explorer</Text>
      <TextInput 
        style={styles.searchInput} 
        placeholder="Search posts by title..." 
        value={search} 
        onChangeText={handleSearch} 
      />
      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" color="#007AFF" /></View>
      ) : error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : (
        <FlatList
          data={filteredPosts}
          keyExtractor={(item) => item.id.toString()}
          ListEmptyComponent={<Text style={styles.emptyText}>No posts found.</Text>}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.body}>{item.body}</Text>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f2f5', paddingTop: 20 },
  center: { flex: 1, justifyContent: 'center' },
  header: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginVertical: 10 },
  searchInput: { height: 45, backgroundColor: '#fff', margin: 15, paddingHorizontal: 15, borderRadius: 10, borderWidth: 1, borderColor: '#ddd' },
  card: { backgroundColor: '#fff', padding: 15, marginHorizontal: 15, marginVertical: 8, borderRadius: 8, elevation: 3 },
  title: { fontSize: 18, fontWeight: 'bold', color: '#333', textTransform: 'capitalize' },
  body: { fontSize: 14, color: '#666', marginTop: 5 },
  errorText: { color: 'red', textAlign: 'center', marginTop: 20 },
  emptyText: { textAlign: 'center', marginTop: 20, color: '#999' }
});