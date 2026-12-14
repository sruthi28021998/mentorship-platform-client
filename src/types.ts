export type Profile = { id: string; full_name: string; role: 'mentor' | 'student' };

export type Session = {
  id: string;
  mentor_id: string;
  student_id: string | null;
  title: string;
  language: string;
  status: 'scheduled' | 'active' | 'ended';
  created_at: string;
};

export const LANGUAGES = ['javascript', 'typescript', 'python', 'java', 'cpp', 'html', 'css'];

export type ChatMessage = {
  id: string;
  sender_id: string | null;
  sender_name: string;
  content: string;
  created_at: string;
  system?: boolean;
};