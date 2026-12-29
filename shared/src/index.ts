export interface ApiResponse<T> { success: boolean; data: T | null; message: string }
export interface PublicUser { id: string; username: string; name: string; headline: string; bio: string; location: string; avatarUrl: string | null; githubUrl: string | null; websiteUrl: string | null }
export interface Skill { id: string; name: string; endorsementCount: number; endorsedByMe: boolean }
export interface Project { id: string; title: string; description: string; techStack: string[]; repoUrl: string | null; liveUrl: string | null; createdAt: string }
export interface BlogPost { id: string; title: string; content: string; tags: string[]; views: number; createdAt: string; updatedAt: string; author: PublicUser }
export interface Connection { id: string; status: 'PENDING'|'ACCEPTED'; requesterId: string; addresseeId: string; requester: PublicUser; addressee: PublicUser; createdAt: string }
export interface Notification { id: string; kind: 'REQUEST'|'ACCEPTED'|'ENDORSEMENT'; message: string; readAt: string|null; createdAt: string; actor: PublicUser }
export interface Profile extends PublicUser { skills: Skill[]; projects: Project[]; posts: BlogPost[]; connectionCount: number; mutualCount: number; connection: Connection|null }
export interface Developer extends PublicUser { skills: Pick<Skill,'id'|'name'>[]; connectionCount: number }
export interface Page<T> { items: T[]; page: number; total: number; pageSize: number }
export interface Dashboard { stats: { projects: number; connections: number; posts: number; endorsements: number }; feed: BlogPost[]; trending: BlogPost[]; suggestions: Developer[] }
export function initials(name: string) { return name.trim().split(/\s+/).slice(0,2).map(s=>s[0]?.toUpperCase()).join('') || 'D' }
