import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, RefreshControl, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/store/auth.store';
import { communityService, CommunityPost, Group } from '@/services/community.service';

export default function Community() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'feed' | 'groups' | 'events'>('feed');
  const [isLoading, setIsLoading] = useState(true);

  // Data state
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);

  useEffect(() => {
    loadData();
  }, [activeTab, user]);

  const loadData = async () => {
    if (!user) return;

    try {
      setIsLoading(true);
      
      if (activeTab === 'feed') {
        const postsData = await communityService.getPosts(user.id);
        setPosts(postsData);
      } else if (activeTab === 'groups') {
        const groupsData = await communityService.getGroups(user.id);
        setGroups(groupsData);
      }
    } catch (error) {
      console.error('Load data error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleReaction = async (postId: string, type: 'like' | 'love' | 'celebrate') => {
    if (!user) return;

    try {
      await communityService.addReaction(postId, user.id, type);
      // Refresh to show updated reactions
      await loadData();
    } catch (error) {
      console.error('Reaction error:', error);
      Alert.alert('Error', 'Failed to add reaction');
    }
  };

  const handleJoinGroup = async (groupId: string) => {
    if (!user) return;

    try {
      await communityService.joinGroup(groupId, user.id);
      // Refresh to show updated membership
      await loadData();
      Alert.alert('Success', 'You joined the group!');
    } catch (error) {
      console.error('Join group error:', error);
      Alert.alert('Error', 'Failed to join group');
    }
  };

  const formatTimeAgo = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInMins = Math.floor(diffInMs / 60000);
    const diffInHours = Math.floor(diffInMins / 60);
    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInMins < 60) return `${diffInMins}m ago`;
    if (diffInHours < 24) return `${diffInHours}h ago`;
    return `${diffInDays}d ago`;
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Community</Text>
        <TouchableOpacity style={styles.createButton}>
          <Text style={styles.createButtonText}>+ Create</Text>
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'feed' && styles.tabActive]}
          onPress={() => setActiveTab('feed')}
        >
          <Text style={[styles.tabText, activeTab === 'feed' && styles.tabTextActive]}>
            Feed
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'groups' && styles.tabActive]}
          onPress={() => setActiveTab('groups')}
        >
          <Text style={[styles.tabText, activeTab === 'groups' && styles.tabTextActive]}>
            Groups
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'events' && styles.tabActive]}
          onPress={() => setActiveTab('events')}
        >
          <Text style={[styles.tabText, activeTab === 'events' && styles.tabTextActive]}>
            Events
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#E94B98" />
        </View>
      ) : (
        <ScrollView
          style={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
        >
          {activeTab === 'feed' ? (
            // Feed Tab
            <>
              {posts.length === 0 ? (
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyIcon}>📝</Text>
                  <Text style={styles.emptyTitle}>No posts yet</Text>
                  <Text style={styles.emptyText}>
                    Be the first to share something with the community!
                  </Text>
                </View>
              ) : (
                posts.map((post) => (
                  <View key={post.id} style={styles.postCard}>
                    {/* Post Header */}
                    <View style={styles.postHeader}>
                      <Image 
                        source={{ uri: post.author?.photo_url || 'https://via.placeholder.com/40' }} 
                        style={styles.authorPhoto} 
                      />
                      <View style={styles.authorInfo}>
                        <Text style={styles.authorName}>{post.author?.display_name || 'User'}</Text>
                        <Text style={styles.postTime}>{formatTimeAgo(post.created_at)}</Text>
                      </View>
                      <TouchableOpacity style={styles.postMenu}>
                        <Text style={styles.postMenuIcon}>⋯</Text>
                      </TouchableOpacity>
                    </View>

                    {/* Post Content */}
                    <Text style={styles.postContent}>{post.content}</Text>

                    {/* Post Images */}
                    {post.media_urls && post.media_urls.length > 0 && (
                      <Image
                        source={{ uri: post.media_urls[0] }}
                        style={styles.postImage}
                        resizeMode="cover"
                      />
                    )}

                    {/* Post Actions */}
                    <View style={styles.postActions}>
                      <View style={styles.postStats}>
                        <Text style={styles.postStat}>
                          {post._count?.reactions || 0} reactions
                        </Text>
                        <Text style={styles.postStat}>•</Text>
                        <Text style={styles.postStat}>{post._count?.comments || 0} comments</Text>
                      </View>

                      <View style={styles.postButtons}>
                        <TouchableOpacity 
                          style={styles.postButton}
                          onPress={() => handleReaction(post.id, 'like')}
                        >
                          <Text style={styles.postButtonIcon}>👍</Text>
                          <Text style={styles.postButtonText}>Like</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.postButton}>
                          <Text style={styles.postButtonIcon}>💬</Text>
                          <Text style={styles.postButtonText}>Comment</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                ))
              )}
            </>
          ) : activeTab === 'groups' ? (
            // Groups Tab
            <>
              {groups.length === 0 ? (
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyIcon}>👥</Text>
                  <Text style={styles.emptyTitle}>No groups yet</Text>
                  <Text style={styles.emptyText}>
                    Create a group to connect with people who share your interests
                  </Text>
                </View>
              ) : (
                <>
                  <View style={styles.groupsGrid}>
                    {groups.map((group) => (
                      <View key={group.id} style={styles.groupCard}>
                        <TouchableOpacity>
                          <Image 
                            source={{ uri: group.cover_image || 'https://via.placeholder.com/300' }} 
                            style={styles.groupCover} 
                          />
                          <View style={styles.groupInfo}>
                            <Text style={styles.groupName} numberOfLines={1}>
                              {group.name}
                            </Text>
                            <Text style={styles.groupMembers}>
                              {group.member_count || 0} members
                            </Text>
                            {!group.is_member && (
                              <TouchableOpacity 
                                style={styles.joinButton}
                                onPress={() => handleJoinGroup(group.id)}
                              >
                                <Text style={styles.joinButtonText}>Join</Text>
                              </TouchableOpacity>
                            )}
                            {group.is_member && (
                              <View style={styles.joinedBadge}>
                                <Text style={styles.joinedText}>✓ Joined</Text>
                              </View>
                            )}
                          </View>
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>

                  <TouchableOpacity style={styles.createGroupButton}>
                    <Text style={styles.createGroupButtonText}>+ Create New Group</Text>
                  </TouchableOpacity>
                </>
              )}
            </>
          ) : (
            // Events Tab
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>🎉</Text>
              <Text style={styles.emptyTitle}>Events coming soon!</Text>
              <Text style={styles.emptyText}>
                Discover and join exciting local events
              </Text>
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
    backgroundColor: '#f9fafb',
  },
  header: {
    backgroundColor: '#ffffff',
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#171717',
  },
  createButton: {
    backgroundColor: '#E94B98',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  createButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ffffff',
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: '#E94B98',
  },
  tabText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#737373',
  },
  tabTextActive: {
    color: '#E94B98',
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  postCard: {
    backgroundColor: '#ffffff',
    marginBottom: 8,
    paddingVertical: 16,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  authorPhoto: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  authorInfo: {
    flex: 1,
  },
  authorName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#171717',
    marginBottom: 2,
  },
  postTime: {
    fontSize: 13,
    color: '#9ca3af',
  },
  postMenu: {
    padding: 4,
  },
  postMenuIcon: {
    fontSize: 20,
    color: '#9ca3af',
  },
  postContent: {
    fontSize: 15,
    color: '#171717',
    lineHeight: 22,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  postImage: {
    width: '100%',
    height: 300,
    marginBottom: 12,
  },
  postActions: {
    paddingHorizontal: 16,
  },
  postStats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  postStat: {
    fontSize: 13,
    color: '#737373',
  },
  postButtons: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    paddingTop: 12,
    gap: 16,
  },
  postButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  postButtonIcon: {
    fontSize: 18,
  },
  postButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#737373',
  },
  groupsGrid: {
    padding: 16,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  groupCard: {
    width: '47%',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  groupCover: {
    width: '100%',
    height: 120,
  },
  groupInfo: {
    padding: 12,
  },
  groupName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#171717',
    marginBottom: 4,
  },
  groupMembers: {
    fontSize: 13,
    color: '#737373',
  },
  createGroupButton: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginVertical: 16,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E94B98',
    borderStyle: 'dashed',
  },
  createGroupButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#E94B98',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingTop: 100,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#171717',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 15,
    color: '#737373',
    textAlign: 'center',
    lineHeight: 22,
  },
  joinButton: {
    backgroundColor: '#E94B98',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginTop: 8,
    alignItems: 'center',
  },
  joinButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#ffffff',
  },
  joinedBadge: {
    backgroundColor: '#00BFA6',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginTop: 8,
    alignItems: 'center',
  },
  joinedText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#ffffff',
  },
});
