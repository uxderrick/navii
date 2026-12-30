import { users } from '../../people-picker/sample.js';
import { DirectoryPage } from './DirectoryPage.js';
import { InboxPage } from './InboxPage.js';
import { TeamPage } from './TeamPage.js';
import { ProfilePage } from './ProfilePage.js';
import { OnboardingPage } from './OnboardingPage.js';
import { BoardPage } from './BoardPage.js';
import { TaskPage } from './TaskPage.js';
import { UpdatesPage } from './UpdatesPage.js';
import { MemberPage } from './MemberPage.js';
import { OrgPage } from './OrgPage.js';
import { CalendarPage } from './CalendarPage.js';
import { WaitingPage } from './WaitingPage.js';
import { GradesPage } from './GradesPage.js';
import { OrdersPage } from './OrdersPage.js';
import { TransactionsPage } from './TransactionsPage.js';
import { TalentPage } from './TalentPage.js';
import { BookingPage } from './BookingPage.js';
import { SendPage } from './SendPage.js';
import { PropertyPage } from './PropertyPage.js';
import { FlightPage } from './FlightPage.js';

const templates = {
  BoardPage, TaskPage, UpdatesPage, MemberPage, OrgPage,
  CalendarPage, WaitingPage, GradesPage, OrdersPage, TransactionsPage,
  TalentPage, BookingPage, SendPage, PropertyPage, FlightPage,
  DirectoryPage, InboxPage, TeamPage, ProfilePage, OnboardingPage,
};

export function PagePreview({ module }: { module: string }) {
  const Page = templates[module as keyof typeof templates];
  return <Page users={module === 'InboxPage' ? users.slice(1) : users}/>;
}
