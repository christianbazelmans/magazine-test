import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  Pressable,
  RefreshControl,
  ScrollView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { WebView } from 'react-native-webview';
import { IssueList } from './src/components/IssueList';
import { fetchIssues } from './src/services/issues';
import { Issue } from './src/types/issues';

type Tab = 'current' | 'back';

export default function App() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('current');

  const loadIssues = useCallback(async () => {
    setError(null);
    try {
      const data = await fetchIssues();
      setIssues(data);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : 'Could not load issues right now.',
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadIssues();
  }, [loadIssues]);

  const currentIssue = useMemo(() => (issues.length > 0 ? [issues[0]] : []), [issues]);
  const backIssues = useMemo(() => issues.slice(1), [issues]);

  if (selectedIssue) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.readerHeader}>
          <Pressable onPress={() => setSelectedIssue(null)} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </Pressable>
          <Text numberOfLines={1} style={styles.readerTitle}>
            {selectedIssue.title}
          </Text>
        </View>
        <WebView source={{ uri: selectedIssue.url }} startInLoadingState />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <Text style={styles.appTitle}>Southern Culture Reader</Text>
        <Text style={styles.subtitle}>Current issue + archive access</Text>
      </View>

      <View style={styles.tabs}>
        <Pressable
          onPress={() => setActiveTab('current')}
          style={[styles.tab, activeTab === 'current' && styles.activeTab]}
        >
          <Text style={[styles.tabText, activeTab === 'current' && styles.activeTabText]}>
            Current Issue
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setActiveTab('back')}
          style={[styles.tab, activeTab === 'back' && styles.activeTab]}
        >
          <Text style={[styles.tabText, activeTab === 'back' && styles.activeTabText]}>
            Back Issues
          </Text>
        </Pressable>
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" />
          <Text style={styles.loadingText}>Loading issues…</Text>
        </View>
      ) : error ? (
        <ScrollView
          contentContainerStyle={styles.center}
          refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={() => {
            setIsRefreshing(true);
            loadIssues();
          }} />}
        >
          <Text style={styles.errorText}>{error}</Text>
          <Text style={styles.helperText}>Pull to refresh and try again.</Text>
        </ScrollView>
      ) : activeTab === 'current' ? (
        <IssueList
          issues={currentIssue}
          onSelect={setSelectedIssue}
          emptyMessage="No current issue found yet."
        />
      ) : (
        <IssueList
          issues={backIssues}
          onSelect={setSelectedIssue}
          emptyMessage="No back issues found yet."
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7f7f7',
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  appTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1c1c1c',
  },
  subtitle: {
    marginTop: 4,
    fontSize: 14,
    color: '#666',
  },
  tabs: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    overflow: 'hidden',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  activeTab: {
    backgroundColor: '#1f5cff',
  },
  tabText: {
    fontWeight: '700',
    color: '#1f5cff',
  },
  activeTabText: {
    color: '#fff',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  loadingText: {
    marginTop: 12,
    color: '#666',
  },
  errorText: {
    color: '#b00020',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 8,
  },
  helperText: {
    fontSize: 13,
    color: '#666',
  },
  readerHeader: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e2e2',
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  backButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: '#eef2ff',
  },
  backButtonText: {
    color: '#1f5cff',
    fontWeight: '700',
  },
  readerTitle: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },
});
