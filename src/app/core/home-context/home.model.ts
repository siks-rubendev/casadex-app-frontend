export interface Home {
  id: string;
  name: string;
  owner_id: string | null;
  created_at: string;
  updated_at: string;
  role: 'ADMIN' | 'MEMBER';
}

export interface HomeMemberUser {
  id: string;
  email: string;
  name: string;
}

export interface HomeMember {
  id: string;
  home_id: string;
  user_id: string;
  role: 'ADMIN' | 'MEMBER';
  joined_at: string;
  user: HomeMemberUser;
}

export interface CreateHomeRequest { name: string; }
export interface UpdateHomeRequest { name: string; }
export interface InviteMemberRequest { email: string; }
