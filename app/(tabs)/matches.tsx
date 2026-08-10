import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, TextInput, RefreshControl, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/store/auth.store';
import { matchService } from '@/services/match.service';
import { EmptyState, LoadingSkeleton } from '@/components/ui';

interface Match {
  id: string;
  matchedAt: string;
  user: {
    id: string;
    name: string;
    age: number | null;
    bio: string | null;
    photo: string | null;
  };
  lastMessage: string | null;
  lastMessageTime: string | null;
  lastMessageSenderId: string | null;
  conversationId: string | null;
}

export default function Matches() {
  const router = useRouter();
  const { user, signOut } = useAuthStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [matches, setMatches] = useState<Match[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    loadMatches();
  }, []);

  const loadMatches = async () => {
    if (!user) return;

    try {
      setIsLoading(true);
      const fetchedMatches = await matchService.getMatches(user.id);
      setMatches(fetchedMatches);
    } catch (error) {
      console.error('Error loading matches:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setIsRefreshing(true);
    await loadMatches();
    setIsRefreshing(false);
  };

  const formatTimeAgo = (timestamp: string): string => {
    const now = new Date();
    const messageTime = new Date(timestamp);
    const diffInSeconds = Math.floor((now.getTime() - messageTime.getTime()) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    return `${Math.floor(diffInSeconds / 604800)}w ago`;
  };

  const getUnreadCount = (match: Match): number => {
    // TODO: Implement unread message count from database
    // For now, return 0
    return 0;
  };

  const handleSignOut = async () => {
    await signOut();
    router.replace('/(auth)/welcome');
  };

  const filteredMatches = matches.filter(match =>
    match.user.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Separate new matches (matched within last 24 hours and no messages)
  const newMatches = filteredMatches.filter(match => {
    const matchedDate = new Date(match.matchedAt);
    const hoursSinceMatch = (Date.now() - matchedDate.getTime()) / (1000 * 60 * 60);
    return hoursSinceMatch < 24 && !match.lastMessage;
  });

  // Matches with messages
  const messagesMatches = filteredMatches.filter(match => match.lastMessage);

  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Messages</Text>
          <Text style={styles.headerSubtitle}>Loading...</Text>
        </View>
        <View style={styles.loadingContainer}>
          <LoadingSkeleton width="90%" height={80} borderRadius="lg" />
          <LoadingSkeleton width="90%" height={80} borderRadius="lg" style={{ marginTop: 16 }} />
          <LoadingSkeleton width="90%" height={80} borderRadius="lg" style={{ marginTop: 16 }} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Messages</Text>
        <Text style={styles.headerSubtitle}>{matches.length} {matches.length === 1 ? 'match' : 'matches'}</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search matches..."
          placeholderTextColor="#9ca3af"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Content */}
      {matches.length === 0 ? (
        <EmptyState
          icon="💕"
          title="No matches yet"
          message="Start swiping to find your perfect match!"
          actionLabel="Go to Discover"
          onAction={() => router.push('/(tabs)/discover')}
        />
      ) : (
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} tintColor="#E94B98" />
          }
        >
          {/* New Matches Section */}
          {newMatches.length > 0 && (
            <View style={styles.newMatchesSection}>
              <Text style={styles.sectionTitle}>New Matches</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.newMatchesScroll}>
                {newMatches.map((match) => (
                  <TouchableOpacity
                    key={match.id}
                    style={styles.newMatchCard}
                    onPress={() => {
                      if (match.conversationId) {
                        router.push(`/chat/${match.conversationId}` as any);
                      }
                    }}
                  >
                    <Image
                      source={{ uri: match.user.photo || 'https://via.placeholder.com/72' }}
                      style={styles.newMatchPhoto}
                    />
                    <View style={styles.newMatchBadge}>
                      <Text style={styles.newMatchBadgeText}>NEW</Text>
                    </View>
                    <Text style={styles.newMatchName} numberOfLines={1}>
                      {match.user.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Messages List */}
          {messagesMatches.length > 0 && (
            <View style={styles.messagesSection}>
              <Text style={styles.sectionTitle}>Messages</Text>
              {messagesMatches.map((match) => {
                const unreadCount = getUnreadCount(match);
                return (
                  <TouchableOpacity
                    key={match.id}
                    style={styles.messageCard}
                    onPress={() => {
                      if (match.conversationId) {
                        router.push(`/chat/${match.conversationId}` as any);
                      }
                    }}
                    activeOpacity={0.7}
                  >
                    <View style={styles.messagePhotoContainer}>
                      <Image
                        source={{ uri: match.user.photo || 'https://via.placeholder.com/56' }}
                        style={styles.messagePhoto}
                      />
                      {unreadCount > 0 && (
                        <View style={styles.unreadBadge}>
                          <Text style={styles.unreadBadgeText}>{unreadCount}</Text>
                        </View>
                      )}
                    </View>

                    <View style={styles.messageContent}>
                      <View style={styles.messageHeader}>
                        <Text style={styles.messageName}>
                          {match.user.name}{match.user.age ? `, ${match.user.age}` : ''}
                        </Text>
                        {match.lastMessageTime && (
                          <Text style={styles.messageTime}>
                            {formatTimeAgo(match.lastMessageTime)}
                          </Text>
                        )}
                      </View>
                      <Text
                        style={[
                          styles.messagePreview,
                          unreadCount > 0 && styles.messagePreviewUnread,
                        ]}
                        numberOfLines={1}
                      >
                        {match.lastMessage || 'Say hello!'}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {filteredMatches.length === 0 && (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>🔍</Text>
              <Text style={styles.emptyTitle}>No matches found</Text>
              <Text style={styles.emptyText}>Try a different search</Text>
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    backgroundColor: '#ffffff',
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#171717',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#737373',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    marginHorizontal: 24,
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#171717',
  },
  newMatchesSection: {
    paddingTop: 24,
    paddingBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#171717',
    marginBottom: 16,
    paddingHorizontal: 24,
  },
  newMatchesScroll: {
    paddingLeft: 24,
  },
  newMatchCard: {
    alignItems: 'center',
    marginRight: 16,
    width: 80,
  },
  newMatchPhoto: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 3,
    borderColor: '#E94B98',
  },
  newMatchBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: '#f43f5e',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  newMatchBadgeText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  newMatchName: {
    fontSize: 13,
    fontWeight: '500',
    color: '#171717',
    marginTop: 8,
    textAlign: 'center',
  },
  messagesSection: {
    paddingTop: 8,
  },
  messagesList: {
    flex: 1,
    paddingTop: 8,
  },
  messageCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  messagePhotoContainer: {
    position: 'relative',
    marginRight: 16,
  },
  messagePhoto: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  unreadBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#f43f5e',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  unreadBadgeText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  messageContent: {
    flex: 1,
  },
  messageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  messageName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#171717',
  },
  messageTime: {
    fontSize: 13,
    color: '#9ca3af',
  },
  messagePreview: {
    fontSize: 14,
    color: '#737373',
  },
  messagePreviewUnread: {
    fontWeight: '600',
    color: '#171717',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingVertical: 48,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#171717',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 15,
    color: '#737373',
    textAlign: 'center',
    lineHeight: 22,
  },
});
