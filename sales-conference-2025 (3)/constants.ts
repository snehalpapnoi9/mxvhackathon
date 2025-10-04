import { Session, Poll } from './types';

export const SESSIONS_DATA: Session[] = [
  {
    id: 'S01',
    title: 'Opening Keynote: The Future of Sales',
    speaker: 'Anjali Sharma, CEO',
    time: '09:00 AM - 10:00 AM',
    description: 'A look into the next decade of sales innovation and strategy.',
    venue: 'Main Auditorium',
    status: 'Upcoming',
    icon: 'Key',
  },
  {
    id: 'S02',
    title: 'AI-Powered Sales Funnels',
    speaker: 'Rohan Verma, Head of Digital Transformation',
    time: '10:30 AM - 11:30 AM',
    description: 'Leveraging AI to optimize your sales process from lead to conversion.',
    venue: 'Hall A',
    status: 'Upcoming',
    icon: 'AI',
  },
  {
    id: 'S03',
    title: 'Mastering Client Relationships',
    speaker: 'Priya Mehta, VP Sales (North)',
    time: '12:00 PM - 01:00 PM',
    description: 'Techniques for building long-lasting and profitable client relationships.',
    venue: 'Hall B',
    status: 'Upcoming',
    icon: 'Users',
  },
  {
    id: 'S04',
    title: 'Closing the Deal: Advanced Negotiation',
    speaker: 'Vikram Singh, Chief Revenue Officer',
    time: '02:00 PM - 03:30 PM',
    description: 'Win-win negotiation tactics for high-stakes deals.',
    venue: 'Main Auditorium',
    status: 'Upcoming',
    icon: 'Trophy',
  },
];

export const DYNAMIC_SESSIONS_DATA = [
  { id: 'DS01', title: 'Keynote: Winning the Market in 2025', duration: 5 },
  { id: 'DS02', title: 'Workshop: Digital Tools for Smarter Selling', duration: 1 },
  { id: 'DS03', title: 'Tea Break', duration: 1 },
  { id: 'DS04', title: 'Panel: Customer-Centric Sales Strategies', duration: 2 },
  { id: 'DS05', title: 'Lunch', duration: 2 },
  { id: 'DS06', title: 'Data-Driven Prospecting and Pipeline Building', duration: 1 },
  { id: 'DS07', title: 'Closing Session: Celebrating Success and Growth Stories', duration: 1 },
];


export const POLLS_DATA: Poll[] = [
  {
    id: 'P01',
    sessionId: 'S02',
    question: 'Which AI tool are you most excited to integrate into your workflow?',
    options: [
      { id: 'O01', text: 'Predictive Lead Scoring' },
      { id: 'O02', text: 'Automated Email Campaigns' },
      { id: 'O03', text: 'Sales Analytics Dashboards' },
      { id: 'O04', text: 'AI Chatbots for Qualification' },
    ],
  },
  {
    id: 'P02',
    sessionId: 'S03',
    question: 'What is the biggest challenge in maintaining client relationships today?',
    options: [
      { id: 'O05', text: 'Lack of face-to-face interaction' },
      { id: 'O06', text: 'Increased client expectations' },
      { id: 'O07', text: 'Competition from other vendors' },
      { id: 'O08', text: 'Time management' },
    ],
  },
    {
    id: 'P03',
    sessionId: 'S04',
    question: 'Which negotiation tactic do you find most effective?',
    options: [
      { id: 'O09', text: 'Anchoring' },
      { id: 'O10', text: 'The "Good Guy/Bad Guy" routine' },
      { id: 'O11', text: 'The Nibble' },
      { id: 'O12', text: 'Creating Urgency' },
    ],
  },
];


export const BRANCHES = ['Ahmedabad', 'Bangalore', 'Delhi NCR'];
export const TSHIRT_SIZES = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'];
export const DIETARY_PREFERENCES = ['Vegetarian', 'Non-Vegetarian', 'Vegan', 'Jain', 'Other', 'None'];