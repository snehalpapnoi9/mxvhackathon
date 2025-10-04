export interface User {
  fullName: string;
  email: string;
  phone: string;
  branch: string;
  tshirtSize: string;
  dietaryPreference: string;
  loginTimestamp: number;
}

export interface Session {
  id: string;
  title: string;
  speaker: string;
  time: string;
  description: string;
  venue: string;
  status: 'Upcoming' | 'Live' | 'Completed';
  icon: 'Key' | 'AI' | 'Users' | 'Trophy';
}

export interface Feedback {
  sessionId: string;
  rating: number;
  comment: string;
}

export interface ChatMessage {
    id:string;
    text: string;
    sender: 'user' | 'bot';
    timestamp: string;
}

export interface PollOption {
  id: string;
  text: string;
}

export interface Poll {
  id: string;
  sessionId: string;
  question: string;
  options: PollOption[];
}