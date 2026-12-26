/* Shared sample data and mocks for UI unit tests.

Mock service bodies are as follows:
  Northern Zone
    Big Region
      River City Area
      Mountain Area
      Rural Area
    Small Region

Mock users as follows.  There is a serveradmin:
  Server Administrator

Here are the admins for the above service bodies:
  Northern Zone Administrator
    Big Region Administrator
      River City Area Administrator
      Mountain Area Administrator
      Rural Area Administrator
    Small Region Administrator

There are a couple of extra service body admins to test other functionality:
  Big Region Admin 2 (owned by serveradmin rather than Northern Zone Admin, to test content for Northern Zone Admin)
  Rural Area Admin 2 (owned by Big Region Admin)

And an observer and a deactivated user:
  Small Region Observer (owned by Northern Zone Admin)
  Small Region Deactivated (owned by Northern Zone Admin)

*/

import { get } from 'svelte/store';
import { render, screen } from '@testing-library/svelte';
import { replace } from '@bmlt-enabled/svelte-spa-router';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { waitFor } from '@testing-library/svelte';

import { ResponseError } from 'bmlt-server-client';
import type {
  Meeting,
  Format,
  FormatCreate,
  FormatUpdate,
  MeetingChangeResource,
  MeetingCreate,
  MeetingUpdate,
  ServiceBody,
  ServiceBodyCreate,
  ServiceBodyEditor,
  ServiceBodyUpdate,
  SettingsBase,
  SettingsUpdate,
  Token,
  User,
  UserCreate,
  UserPartialUpdate,
  UserUpdate
} from 'bmlt-server-client';

import ApiClientWrapper from '../lib/ServerApi';
import { apiCredentials, authenticatedUser } from '../stores/apiCredentials';
import { isDirty } from '../lib/utils';
import App from '../App.svelte';
import runtime from '../../../node_modules/bmlt-server-client/dist/runtime';

type UserEventInstance = ReturnType<typeof userEvent.setup>;

export const serverAdmin: User = {
  description: 'Main Server Administrator',
  displayName: 'Server Administrator',
  email: 'mockadmin@bmlt.app',
  id: 1,
  ownerId: -1,
  type: 'admin',
  username: 'serveradmin'
};

export const northernZoneAdmin: User = {
  description: 'Northern Zone Administrator',
  displayName: 'Northern Zone',
  email: 'nzone@bmlt.app',
  id: 2,
  ownerId: -1,
  type: 'serviceBodyAdmin',
  username: 'NorthernZone'
};

export const bigRegionAdmin: User = {
  description: 'Big Region Administrator',
  displayName: 'Big Region',
  email: 'big@bmlt.app',
  id: 3,
  ownerId: northernZoneAdmin.id,
  type: 'serviceBodyAdmin',
  username: 'BigRegion',
  lastLoginAt: new Date('2025-12-15T10:30:00Z')
};

export const smallRegionAdmin: User = {
  description: 'Small Region Administrator',
  displayName: 'Small Region',
  email: 'small@bmlt.app',
  id: 4,
  ownerId: northernZoneAdmin.id,
  type: 'serviceBodyAdmin',
  username: 'SmallRegion'
};

export const riverCityAreaAdmin: User = {
  description: 'River City Area Administrator',
  displayName: 'River City Area',
  email: 'river@bmlt.app',
  id: 5,
  ownerId: bigRegionAdmin.id,
  type: 'serviceBodyAdmin',
  username: 'RiverCityArea'
};

export const mountainAreaAdmin: User = {
  description: 'Mountain Area Administrator',
  displayName: 'Mountain Area',
  email: 'mountain@bmlt.app',
  id: 6,
  ownerId: bigRegionAdmin.id,
  type: 'serviceBodyAdmin',
  username: 'MountainArea'
};

export const ruralAreaAdmin: User = {
  description: 'Rural Area Administrator',
  displayName: 'Rural Area',
  email: 'rural@bmlt.app',
  id: 7,
  ownerId: bigRegionAdmin.id,
  type: 'serviceBodyAdmin',
  username: 'RuralArea'
};

export const smallRegionObserver: User = {
  description: 'Small Region Observer',
  displayName: 'Small Observer',
  email: 'smallobserver@bmlt.app',
  id: 8,
  ownerId: northernZoneAdmin.id,
  type: 'observer',
  username: 'SmallObserver'
};

export const smallRegionDeactivated: User = {
  description: 'Small Region Deactivated',
  displayName: 'Small Deactivated',
  email: 'smalldeactivated@bmlt.app',
  id: 9,
  ownerId: northernZoneAdmin.id,
  type: 'deactivated',
  username: 'SmallDeactivated'
};

export const bigRegionAdmin2: User = {
  description: 'Big Region Second Administrator',
  displayName: 'Big Region Admin 2',
  email: 'big2@bmlt.app',
  id: 10,
  ownerId: -1,
  type: 'serviceBodyAdmin',
  username: 'BigRegion2'
};

export const ruralAreaAdmin2: User = {
  description: 'Rural Area Second Administrator',
  displayName: 'Rural Area Admin 2',
  email: 'rural2@bmlt.app',
  id: 11,
  ownerId: bigRegionAdmin.id,
  type: 'serviceBodyAdmin',
  username: 'RuralArea2'
};

export const northernZone: ServiceBody = {
  id: 101,
  name: 'Northern Zone',
  adminUserId: northernZoneAdmin.id,
  type: 'ZF',
  parentId: null,
  assignedUserIds: [],
  email: 'nzone@bmlt.app',
  description: 'Northern Zone Description',
  url: 'https://nzone.example.com',
  helpline: '123-456-7890',
  worldId: 'ZF123',
  meetingUpdateUrl: null
};

export const bigRegion: ServiceBody = {
  id: 102,
  name: 'Big Region',
  adminUserId: bigRegionAdmin.id,
  type: 'RG',
  parentId: northernZone.id,
  assignedUserIds: [bigRegionAdmin2.id],
  email: 'big@bmlt.app',
  description: 'Big Region Description',
  url: 'https://bigregion.example.com',
  helpline: '123-555-1212',
  worldId: 'RG125',
  meetingUpdateUrl: null
};

export const smallRegion: ServiceBody = {
  id: 103,
  name: 'Small Region',
  adminUserId: smallRegionAdmin.id,
  type: 'RG',
  parentId: northernZone.id,
  assignedUserIds: [smallRegionObserver.id, smallRegionDeactivated.id],
  email: 'small@bmlt.app',
  description: 'Small Region Description',
  url: 'https://smallregion.example.com',
  helpline: '555-867-5309',
  worldId: 'RG558',
  meetingUpdateUrl: null
};

export const riverCityArea: ServiceBody = {
  id: 104,
  name: 'River City Area',
  adminUserId: riverCityAreaAdmin.id,
  type: 'AS',
  parentId: bigRegion.id,
  assignedUserIds: [],
  email: 'rivercity@bmlt.app',
  description: 'River City Area Description',
  url: 'https://rivercityarea.example.com',
  helpline: '803-555-1212',
  worldId: 'AS128',
  meetingUpdateUrl: null
};

export const mountainArea: ServiceBody = {
  id: 105,
  name: 'Mountain Area',
  adminUserId: mountainAreaAdmin.id,
  type: 'AS',
  parentId: bigRegion.id,
  assignedUserIds: [northernZoneAdmin.id], // the Northern Zone admin can edit this service body anyway -- this is here to test whether hidden editors are handled correctly
  email: 'mountain@bmlt.app',
  description: 'Mountain Area Description',
  url: 'https://mountainarea.example.com',
  helpline: '803-555-4242',
  worldId: 'AS428',
  meetingUpdateUrl: null
};

export const ruralArea: ServiceBody = {
  id: 106,
  name: 'Rural Area',
  adminUserId: ruralAreaAdmin.id,
  type: 'AS',
  parentId: bigRegion.id,
  assignedUserIds: [ruralAreaAdmin2.id],
  email: 'rural@bmlt.app',
  description: 'Rural Area Description',
  url: 'https://ruralarea.example.com',
  helpline: '803-555-7247',
  worldId: 'AS778',
  meetingUpdateUrl: 'https://ruralarea.example.com/meeting-update'
};

export const closedFormat: Format = {
  id: 4,
  translations: [
    { key: 'C', language: 'en', name: 'Closed', description: 'This meeting is closed to non-addicts. You should attend only if you believe that you may have a problem with substance abuse.' },
    { key: 'C', language: 'es', name: 'Cerrado', description: 'Esta reunión está cerrada a los no adictos. Usted debe asistir solamente si cree que puede tener un problema con abuso de drogas.' }
  ],
  worldId: 'CLOSED',
  type: 'OPEN_OR_CLOSED'
};

export const openFormat: Format = {
  id: 17,
  translations: [
    { key: 'O', language: 'en', name: 'Open', description: 'This meeting is open to addicts and non-addicts alike. All are welcome.' },
    { key: 'O', language: 'es', name: 'Abierta', description: 'Esta reunión está abierta a los adictos y a los no adictos por igual. Todos son bienvenidos.' }
  ],
  worldId: 'OPEN',
  type: 'OPEN_OR_CLOSED'
};

export const discussionFormat: Format = {
  id: 22,
  translations: [
    { key: 'D', language: 'en', name: 'Discussion', description: 'This meeting invites participation by all attendees.' },
    { key: 'D', language: 'es', name: 'Discusión', description: 'Esta reunión invita la participación de todos los asistentes.' }
  ],
  worldId: 'DISC',
  type: 'MEETING_FORMAT'
};

export const basicTextFormat: Format = {
  id: 19,
  translations: [
    { key: 'BT', language: 'de', name: 'BasicText', description: 'Lesen aus dem Basic Text' },
    { key: 'BT', language: 'en', name: 'Basic Text', description: 'This meeting is focused on discussion of the Basic Text of Narcotics Anonymous.' },
    { key: 'BT', language: 'es', name: 'Texto Básico', description: 'Esta reunión se centra en la discusión del texto básico de Narcóticos Anónimos.' }
  ],
  worldId: 'BT',
  type: 'MEETING_FORMAT'
};

export const jtFormat: Format = {
  id: 21,
  translations: [
    { key: 'JT', language: 'en', name: '"Just for Today"', description: 'This meeting is focused on discussion of the Just For Today text.' },
    { key: 'JT', language: 'es', name: 'Solo por Hoy', description: 'Esta reunión se centra en la discusión del texto Solo por Hoy.' }
  ],
  worldId: 'JFT',
  type: 'MEETING_FORMAT'
};

export const agnosticFormat: Format = {
  id: 23,
  translations: [{ key: 'Ag', language: 'de', name: 'Agnostisch', description: 'Agnostiker- und Atheistenfreundliches Meeting.' }],
  worldId: '',
  type: 'COMMON_NEEDS_OR_RESTRICTION'
};

export const virtualMeetingFormat: Format = {
  id: 24,
  translations: [{ key: 'VM', language: 'en', name: 'Virtual Meeting', description: 'Meets Virtually' }],
  worldId: 'VM',
  type: 'FC2'
};

export const beginnersFormat: Format = {
  id: 25,
  translations: [{ key: 'B', language: 'en', name: 'Beginners', description: 'This meeting is focused on the needs of new members of NA.' }],
  worldId: 'BEG',
  type: 'FC3'
};

export const ruralMeeting: Meeting = {
  busLines: '',
  comments: '',
  contactEmail1: '',
  contactEmail2: '',
  contactName1: '',
  contactName2: '',
  contactPhone1: '',
  contactPhone2: '',
  adminNotes: '',
  day: 4,
  duration: '01:00',
  email: '',
  formatIds: [closedFormat.id, discussionFormat.id],
  id: 1061,
  latitude: 41.088456,
  locationCitySubsection: '',
  locationInfo: '',
  locationMunicipality: 'Nyack',
  locationNation: 'USA',
  locationNeighborhood: '',
  locationPostalCode1: '10960',
  locationProvince: 'NY',
  locationStreet: '67 S. Rural Dr',
  locationSubProvince: 'Rockland',
  locationText: 'The Rural Church',
  longitude: -73.918978,
  name: 'Real Talk',
  phoneMeetingNumber: '',
  published: true,
  serviceBodyId: ruralArea.id,
  startTime: '19:30',
  temporarilyVirtual: false,
  timeZone: 'America/New_York',
  trainLines: '',
  venueType: 1,
  virtualMeetingAdditionalInfo: '',
  virtualMeetingLink: '',
  worldId: 'G00212222'
};

export const ruralMeeting2: Meeting = {
  busLines: '',
  comments: '',
  contactEmail1: '',
  contactEmail2: '',
  contactName1: '',
  contactName2: '',
  contactPhone1: '',
  contactPhone2: '',
  day: 2,
  duration: '01:30',
  email: '',
  formatIds: [openFormat.id, basicTextFormat.id],
  id: 1062,
  latitude: 41.088456,
  locationCitySubsection: '',
  locationInfo: '',
  locationMunicipality: 'Nyack',
  locationNation: 'USA',
  locationNeighborhood: '',
  locationPostalCode1: '10960',
  locationProvince: 'NY',
  locationStreet: '100 S. Rural Dr',
  locationSubProvince: 'Rockland',
  locationText: 'Rural Community Hall',
  longitude: -73.918978,
  name: 'Country Recovery',
  phoneMeetingNumber: '',
  published: true,
  serviceBodyId: ruralArea.id,
  startTime: '18:00',
  temporarilyVirtual: false,
  timeZone: 'America/New_York',
  trainLines: '',
  venueType: 1,
  virtualMeetingAdditionalInfo: '',
  virtualMeetingLink: '',
  worldId: 'G00212223'
};

export const mountainMeeting: Meeting = {
  busLines: '',
  comments: '',
  contactEmail1: '',
  contactEmail2: '',
  contactName1: '',
  contactName2: '',
  contactPhone1: '',
  contactPhone2: '',
  adminNotes: '',
  day: 6,
  duration: '01:00',
  email: '',
  formatIds: [openFormat.id],
  id: 1051,
  latitude: 39.4817,
  locationCitySubsection: '',
  locationInfo: '',
  locationMunicipality: 'Breckenridge',
  locationNation: 'USA',
  locationNeighborhood: '',
  locationPostalCode1: '80014',
  locationProvince: 'CO',
  locationStreet: '123 Summit Rd',
  locationSubProvince: 'Summit',
  locationText: 'The Mountain Club',
  longitude: -106.0384,
  name: 'Mountain Meeting',
  phoneMeetingNumber: '',
  published: true,
  serviceBodyId: mountainArea.id,
  startTime: '19:00',
  temporarilyVirtual: false,
  timeZone: 'America/Denver',
  trainLines: '',
  venueType: 1,
  virtualMeetingAdditionalInfo: '',
  virtualMeetingLink: '',
  worldId: 'G00222222'
};

export const riverCityMeeting: Meeting = {
  busLines: '',
  comments: '',
  contactEmail1: '',
  contactEmail2: '',
  contactName1: '',
  contactName2: '',
  contactPhone1: '',
  contactPhone2: '',
  adminNotes: '',
  day: 2,
  duration: '01:30',
  email: '',
  formatIds: [openFormat.id, basicTextFormat.id],
  id: 1041,
  latitude: 34.123456,
  locationCitySubsection: '',
  locationInfo: '',
  locationMunicipality: 'River City',
  locationNation: 'USA',
  locationNeighborhood: '',
  locationPostalCode1: '29201',
  locationProvince: 'SC',
  locationStreet: '789 River St',
  locationSubProvince: 'Richland',
  locationText: 'River Community Center',
  longitude: -81.0346,
  name: 'River Reflections',
  phoneMeetingNumber: '',
  published: true,
  serviceBodyId: riverCityArea.id,
  startTime: '18:00',
  temporarilyVirtual: false,
  timeZone: 'America/New_York',
  trainLines: '',
  venueType: 1,
  virtualMeetingAdditionalInfo: '',
  virtualMeetingLink: '',
  worldId: 'G00333333'
};

export const smallRegionMeeting: Meeting = {
  busLines: '',
  comments: '',
  contactEmail1: '',
  contactEmail2: '',
  contactName1: '',
  contactName2: '',
  contactPhone1: '',
  contactPhone2: '',
  adminNotes: '',
  day: 1,
  duration: '01:15',
  email: '',
  formatIds: [closedFormat.id, jtFormat.id],
  id: 1031,
  latitude: 38.89511,
  locationCitySubsection: '',
  locationInfo: '',
  locationMunicipality: 'Smallville',
  locationNation: 'USA',
  locationNeighborhood: '',
  locationPostalCode1: '20500',
  locationProvince: 'DC',
  locationStreet: '1600 Small St NW',
  locationSubProvince: '',
  locationText: 'Smallville Hall',
  longitude: -77.03637,
  name: 'Small Beginnings',
  phoneMeetingNumber: '',
  published: true,
  serviceBodyId: smallRegion.id,
  startTime: '17:45',
  temporarilyVirtual: false,
  timeZone: 'America/New_York',
  trainLines: '',
  venueType: 1,
  virtualMeetingAdditionalInfo: '',
  virtualMeetingLink: '',
  worldId: 'G00444444'
};

export const bigRegionMeeting: Meeting = {
  busLines: '',
  comments: '',
  contactEmail1: '',
  contactEmail2: '',
  contactName1: '',
  contactName2: '',
  contactPhone1: '',
  contactPhone2: '',
  adminNotes: '',
  day: 5,
  duration: '02:00',
  email: '',
  formatIds: [closedFormat.id, discussionFormat.id],
  id: 1021,
  latitude: 40.712776,
  locationCitySubsection: '',
  locationInfo: '',
  locationMunicipality: 'Big City',
  locationNation: 'USA',
  locationNeighborhood: '',
  locationPostalCode1: '10001',
  locationProvince: 'NY',
  locationStreet: '500 Big Ave',
  locationSubProvince: 'Manhattan',
  locationText: 'Big Region Headquarters',
  longitude: -74.005974,
  name: 'Big Region Gathering',
  phoneMeetingNumber: '',
  published: true,
  serviceBodyId: bigRegion.id,
  startTime: '20:00',
  temporarilyVirtual: false,
  timeZone: 'America/New_York',
  trainLines: '',
  venueType: 1,
  virtualMeetingAdditionalInfo: '',
  virtualMeetingLink: '',
  worldId: 'G00555555'
};

// bigRegionMeeting is the only meeting with changes
export const bigRegionMeetingChanges: MeetingChangeResource[] = [
  {
    dateString: '8:00 PM, 3/2/2025',
    details: ['The day of the week on which the meeting gathers was changed from "Wednesday" to "Friday".', 'The World Committee Code was added as "G1234"'],
    serviceBodyName: 'Big Region',
    userName: 'Big Region'
  },
  {
    dateString: '7:00 PM, 2/2/2025',
    details: ['The meeting was created.'],
    serviceBodyName: 'Big Region',
    userName: 'Server Administrator'
  }
];

export const allServiceBodies: ServiceBody[] = [northernZone, bigRegion, smallRegion, riverCityArea, mountainArea, ruralArea];

export const allFormats: Format[] = [agnosticFormat, basicTextFormat, beginnersFormat, closedFormat, discussionFormat, jtFormat, openFormat, virtualMeetingFormat];

export const allMeetings: Meeting[] = [ruralMeeting, ruralMeeting2, mountainMeeting, riverCityMeeting, bigRegionMeeting, smallRegionMeeting];

const allUsersAndPasswords = [
  { user: serverAdmin, password: 'serveradmin-password' },
  { user: northernZoneAdmin, password: 'northern-zone-password' },
  { user: bigRegionAdmin, password: 'big-region-password' },
  { user: smallRegionAdmin, password: 'small-region-password' },
  { user: riverCityAreaAdmin, password: 'river-city-area-password' },
  { user: mountainAreaAdmin, password: 'mountain-area-password' },
  { user: ruralAreaAdmin, password: 'rural-area-password' },
  { user: smallRegionObserver, password: 'small-region-observer-password' },
  { user: smallRegionDeactivated, password: 'small-region-deactivated-password' },
  { user: bigRegionAdmin2, password: 'big-region2-password' },
  { user: ruralAreaAdmin2, password: 'rural-area2-password' }
];

export const allUsers = allUsersAndPasswords.map((x) => x.user);

// mocked values for editing, creating, and deleting a user
export let mockSavedUserCreate: UserCreate | null;
export let mockSavedUserUpdate: UserUpdate | null;
export let mockSavedUserPartialUpdate: UserPartialUpdate | null;
export let mockDeletedUserId: number | null = null;
let mockSavedUserUpdateId: number | null;
let mockSavedUserPartialUpdateId: number | null;

// if 'badUser' is true, getServiceBodies should throw an exception
let badUser = false;

function findPassword(name: string): string {
  for (let i = 0; i < allUsersAndPasswords.length; i++) {
    if (allUsersAndPasswords[i].user.username === name) {
      return allUsersAndPasswords[i].password;
    }
  }
  throw new Error('internal testing error - could not find password for given username');
}

function userHasDependents(id: number): boolean {
  for (let i = 0; i < allUsersAndPasswords.length; i++) {
    if (allUsersAndPasswords[i].user.ownerId === id) {
      return true;
    }
  }
  for (let i = 0; i < allServiceBodies.length; i++) {
    if (allServiceBodies[i].assignedUserIds.includes(id)) {
      return true;
    }
  }
  return false;
}

function serviceBodyHasDependents(id: number): boolean {
  for (let i = 0; i < allServiceBodies.length; i++) {
    if (allServiceBodies[i].parentId === id) {
      return true;
    }
  }
  return false;
}

function formatInUse(id: number): boolean {
  for (const m of allMeetings) {
    if (m.formatIds.includes(id)) {
      return true;
    }
  }
  return false;
}

function duplicateFormatKey(formatId: number, formatUpdate: FormatUpdate) {
  for (let i = 0; i < formatUpdate.translations.length; i++) {
    const updatedtr = formatUpdate.translations[i];
    for (let j = 0; j < allFormats.length; j++) {
      if (allFormats[j].id !== formatId) {
        for (let k = 0; k < allFormats[j].translations.length; k++) {
          const tr = allFormats[j].translations[k];
          if (tr.key === updatedtr.key && tr.language === updatedtr.language) {
            return true;
          }
        }
      }
    }
  }
  return false;
}

// define a mock authToken that expires 24 hours from now
// to trigger a call to authRefresh, set the token to expire in 1 hour instead
function generateMockAuthToken(userId: number): Token {
  // the token uses PHP's time rather than Javascript's time, so seconds from the epoch instead of milliseconds
  const now: number = Math.round(new Date().valueOf() / 1000);
  return {
    accessToken: 'mysteryString42',
    expiresAt: now + 60 * 60 * 24,
    tokenType: 'bearer',
    userId: userId
  };
}

async function mockGetUser(params: { userId: number }): Promise<User> {
  const mockUser = allUsers.find((u) => u.id === params.userId);
  if (!mockUser || params.userId === mockDeletedUserId) {
    // this error would be thrown if the userId is either something completely random,
    // or of a newly created user (we're not trying to mock that), or a user that was just deleted
    throw new Error('error in mockGetUser -- unknown or recently deleted user');
  }
  // unfortunately svelte might munge the user object, so return a copy
  if (mockSavedUserUpdate && mockUser.id === mockSavedUserUpdateId) {
    return { ...mockUser, ...mockSavedUserUpdate };
  } else if (mockSavedUserPartialUpdate && mockUser.id === mockSavedUserPartialUpdateId) {
    return { ...mockUser, ...mockSavedUserPartialUpdate };
  } else {
    return { ...mockUser };
  }
}

// The value of initOverrides is not used in the mock, so tell the linter it's ok.
// eslint-disable-next-line
async function mockGetUsers(initOverrides?: RequestInit | runtime.InitOverrideFunction): Promise<User[]> {
  if (mockSavedUserCreate || mockSavedUserUpdate || mockSavedUserPartialUpdate || mockDeletedUserId) {
    // If we want mockGetUsers to work after creating, deleting, or updating a user, we'd need to account for
    // the new/changed/deleted user when computing the result.  Right now none of the unit tests need this.
    throw new Error('internal error -- mockGetUsers not set up to work after creating, deleting, or updating a user');
  }
  const userId = get(authenticatedUser)?.id;
  if (!userId) {
    throw new Error('internal error -- trying to get users when no simulated user is logged in');
  }
  // unfortunately svelte might munge the user object, so return a deep copy of allUsers
  const allUsersCopy: User[] = allUsers.map((u) => ({ ...u }));
  if (userId === serverAdmin.id) {
    return allUsersCopy;
  } else {
    return allUsersCopy.filter((u) => u.id === userId || u.ownerId === userId);
  }
}

function makeResponse(msg: string, status: number, statusText: string): Response {
  const m = `{ "message": "${msg}" }`;
  const unicodeMsg = Uint8Array.from(Array.from(m).map((x) => x.charCodeAt(0)));
  const strm = new ReadableStream({
    start(controller) {
      controller.enqueue(unicodeMsg);
      controller.close();
    }
  });
  return new Response(strm, { status: status, statusText: statusText });
}

async function mockAuthToken(authTokenRequest: { tokenCredentials: { username: string; password: string } }): Promise<Token> {
  const n = authTokenRequest.tokenCredentials.username;
  const p = authTokenRequest.tokenCredentials.password;
  if (n === 'throttled') {
    throw new ResponseError(makeResponse('Too many login attempts. Please try again later.', 429, 'Too Many Requests'), 'Response returned an error code');
  }
  for (let i = 0; i < allUsersAndPasswords.length; i++) {
    if (allUsersAndPasswords[i].user.username === n && allUsersAndPasswords[i].password === p) {
      if (allUsersAndPasswords[i].user.type === 'deactivated') {
        throw new ResponseError(makeResponse('User is deactivated.', 403, 'Unauthorized'), 'Response returned an error code');
      } else {
        return generateMockAuthToken(allUsersAndPasswords[i].user.id);
      }
    }
  }
  throw new ResponseError(makeResponse('The provided credentials are incorrect.', 401, 'Unauthorized'), 'Response returned an error code');
}

async function mockAuthRefresh(): Promise<Token> {
  const userId = get(authenticatedUser)?.id;
  if (userId) {
    return generateMockAuthToken(userId);
  } else {
    throw new Error('internal error -- authenticated user not found');
  }
}

async function mockAuthLogout(): Promise<void> {
  // Nothing to do here!
  // For mocking authentication we just rely on the authenticatedUser in the ApiCredentialsStore
}

async function mockCreateUser({ userCreate: user }: { userCreate: UserCreate }): Promise<User> {
  if (mockSavedUserCreate) {
    throw new Error('internal error -- mocking not currently set up to create more than one user');
  }
  mockSavedUserCreate = user;
  return {
    username: user.username,
    type: user.type,
    displayName: user.displayName,
    description: user.description || '',
    email: user.email || '',
    ownerId: user.ownerId || -1,
    id: 42 // just make up an ID.  This assumes we aren't making more than one user in a test, or saving the new user between tests.
  };
}

async function mockUpdateUser({ userId: id, userUpdate: u }: { userId: number; userUpdate: UserUpdate }): Promise<void> {
  mockSavedUserUpdateId = id;
  mockSavedUserUpdate = u;
}

async function mockPartialUpdateUser({ userId: id, userPartialUpdate: u }: { userId: number; userPartialUpdate: UserPartialUpdate }): Promise<void> {
  mockSavedUserPartialUpdateId = id;
  mockSavedUserPartialUpdate = u;
}

async function mockDeleteUser({ userId: id }: { userId: number }): Promise<void> {
  if (userHasDependents(id)) {
    throw new ResponseError(makeResponse('Conflict', 409, 'Unauthorized'), 'Response returned an error code');
  }
  mockDeletedUserId = id;
}

// Service Body Mock Functions
async function mockGetServiceBody(params: { serviceBodyId: number }): Promise<ServiceBody> {
  const mockServiceBody = allServiceBodies.find((s) => s.id === params.serviceBodyId);
  if (mockServiceBody) {
    return mockServiceBody;
  }
  throw new Error('unknown service body -- something went wrong');
}

async function mockGetServiceBodies(): Promise<ServiceBody[]> {
  if (badUser) {
    throw new Error('bad user -- unable to get service bodies');
  }
  const userId = get(authenticatedUser)?.id;
  if (!userId) {
    throw new Error('internal error -- trying to get service bodies when no simulated user is logged in');
  } else {
    return [northernZone, bigRegion, smallRegion, riverCityArea, mountainArea, ruralArea];
  }
}

// mocks for editing, creating, and deleting a Service Body
export let mockSavedServiceBodyCreate: ServiceBodyCreate | null;
export let mockSavedServiceBodyUpdate: ServiceBodyUpdate | null;
export let mockDeletedServiceBodyId: number | null = null;

async function mockCreateServiceBody({ serviceBodyCreate: serviceBody }: { serviceBodyCreate: ServiceBodyCreate }): Promise<ServiceBody> {
  mockSavedServiceBodyCreate = serviceBody;
  return {
    adminUserId: serviceBody.adminUserId,
    type: serviceBody.type,
    parentId: serviceBody.parentId,
    assignedUserIds: serviceBody.assignedUserIds,
    name: serviceBody.name,
    email: serviceBody.email || '',
    description: serviceBody.description || '',
    url: serviceBody.url || '',
    helpline: serviceBody.helpline || '',
    worldId: serviceBody.worldId || '',
    meetingUpdateUrl: serviceBody.meetingUpdateUrl || null,
    id: 9
  };
}

async function mockUpdateServiceBody({ serviceBodyId: _, serviceBodyUpdate: serviceBody }: { serviceBodyId: number; serviceBodyUpdate: ServiceBodyUpdate }): Promise<void> {
  mockSavedServiceBodyUpdate = serviceBody;
}

async function mockGetServiceBodyEditors({ serviceBodyId }: { serviceBodyId: number }): Promise<ServiceBodyEditor[]> {
  const sb = allServiceBodies.find((s) => s.id === serviceBodyId);
  if (!sb) {
    throw new ResponseError(makeResponse('Not Found', 404, 'Not Found'), 'Response returned an error code');
  }
  const caller = get(authenticatedUser);
  if (!caller) {
    throw new Error('internal error -- trying to get editors when no simulated user is logged in');
  }
  const callerCanManage = (u: User): boolean => {
    if (caller.type === 'admin') return true;
    if (u.id === caller.id) return true;
    return caller.type === 'serviceBodyAdmin' && u.ownerId === caller.id;
  };
  return sb.assignedUserIds
    .map((id) => allUsers.find((u) => u.id === id))
    .filter((u): u is User => Boolean(u))
    .map((u) => ({ userId: u.id, displayName: u.displayName, readOnly: !callerCanManage(u) }));
}

async function mockDeleteServiceBody({ serviceBodyId: id, force }: { serviceBodyId: number; force?: string }): Promise<void> {
  const forceDelete = force === 'true';

  if (serviceBodyHasDependents(id)) {
    throw new ResponseError(makeResponse('Conflict', 409, 'Unauthorized'), 'Response returned an error code');
  }

  if (!forceDelete && allMeetings.some((m) => m.serviceBodyId === id)) {
    throw new ResponseError(makeResponse('Conflict', 409, 'Unauthorized'), 'Response returned an error code');
  }

  mockDeletedServiceBodyId = id;
}

// Format Mock Functions
async function mockGetFormat(params: { formatId: number }): Promise<Format> {
  const mockFormat = allFormats.find((f) => f.id === params.formatId);
  if (mockFormat) {
    return mockFormat;
  }
  throw new Error('unknown format -- something went wrong');
}

async function mockGetFormats(): Promise<Format[]> {
  const userId = get(authenticatedUser)?.id;
  if (!userId) {
    throw new Error('internal error -- trying to get formats when no simulated user is logged in');
  } else {
    return allFormats;
  }
}

// mocks for editing, creating, and deleting a Format
export let mockSavedFormatCreate: FormatCreate | null;
export let mockSavedFormatUpdate: FormatUpdate | null;
export let mockDeletedFormatId: number | null = null;

async function mockCreateFormat({ formatCreate: format }: { formatCreate: FormatCreate }): Promise<Format> {
  if (format.translations.length === 0) {
    throw new ResponseError(makeResponse('The translations field is required.', 422, 'Unprocessable Content'), 'Response returned an error code');
  }
  mockSavedFormatCreate = format;
  return {
    translations: format.translations || [{ key: 'O', language: 'en', name: 'Open', description: 'This meeting is open to addicts and non-addicts alike. All are welcome.' }],
    type: format.type || '',
    worldId: format.worldId || '',
    id: 19
  };
}

async function mockUpdateFormat({ formatId: formatId, formatUpdate: formatUpdate }: { formatId: number; formatUpdate: FormatUpdate }): Promise<void> {
  if (formatUpdate.translations.length === 0) {
    throw new ResponseError(makeResponse('The translations field is required.', 422, 'Unprocessable Content'), 'Response returned an error code');
  }
  if (duplicateFormatKey(formatId, formatUpdate)) {
    // the exact error message is correct only for one duplicate key, but this is adequate for our unit tests
    throw new ResponseError(makeResponse("translations.0.key cannot be the same as another format's for the same language.", 422, 'Unprocessable Content'), 'Response returned an error code');
  }
  for (let i = 0; i < formatUpdate.translations.length; i++) {
    const t = formatUpdate.translations[i];
    // similarly .... the exact error message is correct only for one missing field in only one translation, but it's adequate for our unit tests
    if (!t.key) {
      throw new ResponseError(makeResponse('The translations.0.key field is required.', 422, 'Unprocessable Content'), 'Response returned an error code');
    }
    if (!t.name) {
      throw new ResponseError(makeResponse('The translations.0.name field is required.', 422, 'Unprocessable Content'), 'Response returned an error code');
    }
    if (!t.description) {
      throw new ResponseError(makeResponse('The translations.0.description field is required.', 422, 'Unprocessable Content'), 'Response returned an error code');
    }
  }
  mockSavedFormatUpdate = formatUpdate;
}

async function mockDeleteFormat({ formatId: id }: { formatId: number }): Promise<void> {
  if (formatInUse(id)) {
    throw new ResponseError(makeResponse('Conflict', 409, 'Unauthorized'), 'Response returned an error code');
  }
  mockDeletedFormatId = id;
}

// Meeting Mock Functions
async function mockGetMeeting(params: { meetingId: number }): Promise<Meeting> {
  const mockMeeting = allMeetings.find((m) => m.id === params.meetingId);
  if (mockMeeting) {
    return mockMeeting;
  }
  throw new Error('unknown meeting -- something went wrong');
}

async function mockGetMeetings(params?: { serviceBodyIds?: string }): Promise<Meeting[]> {
  const userId = get(authenticatedUser)?.id;
  if (!userId) {
    throw new Error('internal error -- trying to get meetings when no simulated user is logged in');
  }

  if (params?.serviceBodyIds) {
    const serviceBodyIdList = params.serviceBodyIds.split(',').map((id: string) => parseInt(id.trim()));
    return allMeetings.filter((m) => serviceBodyIdList.includes(m.serviceBodyId));
  }

  return allMeetings;
}

// mocks for editing, creating, and deleting a Meeting
export let mockSavedMeetingCreate: MeetingCreate | null;
export let mockSavedMeetingUpdate: MeetingUpdate | null;
export let mockDeletedMeetingId: number | null = null;

export function getSavedMeetingUpdate(): MeetingUpdate | null {
  return mockSavedMeetingUpdate;
}

async function mockCreateMeeting({ meetingCreate: meeting }: { meetingCreate: MeetingCreate }): Promise<Meeting> {
  mockSavedMeetingCreate = meeting;
  return {
    busLines: meeting.busLines || '',
    comments: meeting.comments || '',
    contactEmail1: meeting.contactEmail1 || '',
    contactEmail2: meeting.contactEmail2 || '',
    contactName1: meeting.contactName1 || '',
    contactName2: meeting.contactName2 || '',
    contactPhone1: meeting.contactPhone1 || '',
    contactPhone2: meeting.contactPhone2 || '',
    adminNotes: meeting.adminNotes || '',
    day: meeting.day || 1,
    duration: meeting.duration || '01:00',
    email: meeting.email || '',
    formatIds: meeting.formatIds || [],
    id: 463,
    latitude: meeting.latitude || 39.4817,
    locationCitySubsection: meeting.locationCitySubsection || '',
    locationInfo: meeting.locationInfo || '',
    locationMunicipality: meeting.locationMunicipality || '',
    locationNation: meeting.locationNation || '',
    locationNeighborhood: meeting.locationNeighborhood || '',
    locationPostalCode1: meeting.locationPostalCode1 || '',
    locationProvince: meeting.locationProvince || '',
    locationStreet: meeting.locationStreet || '',
    locationSubProvince: meeting.locationSubProvince || '',
    locationText: meeting.locationText || '',
    longitude: meeting.longitude || -106.0384,
    name: meeting.name || 'NA Meeting',
    phoneMeetingNumber: meeting.email || '',
    published: meeting.published || false,
    serviceBodyId: mountainArea.id,
    startTime: '19:00',
    temporarilyVirtual: meeting.temporarilyVirtual || false,
    timeZone: meeting.timeZone || 'America/Denver',
    trainLines: meeting.trainLines || '',
    venueType: meeting.venueType || 1,
    virtualMeetingAdditionalInfo: meeting.virtualMeetingAdditionalInfo || '',
    virtualMeetingLink: meeting.virtualMeetingLink || '',
    worldId: meeting.worldId || ''
  };
}

async function mockUpdateMeeting({ meetingId: _, meetingUpdate: meeting }: { meetingId: number; meetingUpdate: MeetingUpdate }): Promise<void> {
  mockSavedMeetingUpdate = meeting;
}

async function mockDeleteMeeting({ meetingId: id }: { meetingId: number }): Promise<void> {
  mockDeletedMeetingId = id;
}

// meeting changes
async function mockGetMeetingChanges({ meetingId: id }: { meetingId: number }): Promise<MeetingChangeResource[]> {
  if (id === bigRegionMeeting.id) {
    return bigRegionMeetingChanges;
  } else {
    return [];
  }
}

// laravel log mocks
export const laravelLogMissing = { missing: false };
async function mockGetLaravelLog(): Promise<Blob & { name: string }> {
  if (laravelLogMissing.missing) {
    throw new ResponseError(makeResponse('Response Error', 404, 'Not Found'), 'Response returned an error code');
  }
  // u represents the gzipped file laravel.log with contents 'test\n'
  const u = new Uint8Array([31, 139, 8, 0, 0, 0, 0, 0, 2, 3, 43, 73, 45, 46, 225, 2, 0, 198, 53, 185, 59, 5, 0, 0, 0]);
  return Object.assign(new Blob([u], { type: 'application/gzip' }), { name: 'laravel.log' });
}

// Settings Mock Data and Functions
export const mockSettings: SettingsBase = {
  googleApiKey: 'AIzaSyCTRjSYhE685S0QHbRTDqRl1YKD44KXSKw',
  changeDepthForMeetings: 5,
  defaultSortKey: 'weekday',
  language: 'en',
  defaultDurationTime: '01:30:00',
  regionBias: 'us',
  distanceUnits: 'mi',
  meetingStatesAndProvinces: ['MA', 'CT', 'RI'],
  meetingCountiesAndSubProvinces: ['Berkshire', 'Dukes'],
  searchSpecMapCenterLongitude: -118.563659,
  searchSpecMapCenterLatitude: 34.235918,
  searchSpecMapCenterZoom: 6,
  numberOfMeetingsForAuto: 10,
  autoGeocodingEnabled: false,
  countyAutoGeocodingEnabled: false,
  zipAutoGeocodingEnabled: true,
  defaultClosedStatus: false,
  enableLanguageSelector: true,
  includeServiceBodyEmailInSemantic: false,
  bmltTitle: 'BMLT Administration',
  bmltNotice: "We've upgraded the BMLT to 4.0.0 with a new interface! Please report any issues to bmlt@sezf.org",
  formatLangNames: { fa: 'Farsi' }
};

export let mockSavedSettingsUpdate: SettingsUpdate | null = null;

async function mockGetSettings(): Promise<Record<string, any>> {
  const userId = get(authenticatedUser)?.id;
  if (!userId) {
    throw new Error('internal error -- trying to get settings when no simulated user is logged in');
  }
  if (get(authenticatedUser)?.type !== 'admin') {
    throw new ResponseError(makeResponse('Forbidden', 403, 'Forbidden'), 'Response returned an error code');
  }

  return mockSettings;
}

async function mockUpdateSettings({ settingsUpdate }: { settingsUpdate: SettingsUpdate }): Promise<void> {
  const userId = get(authenticatedUser)?.id;
  if (!userId) {
    throw new Error('internal error -- trying to update settings when no simulated user is logged in');
  }
  if (get(authenticatedUser)?.type !== 'admin') {
    throw new ResponseError(makeResponse('Forbidden', 403, 'Forbidden'), 'Response returned an error code');
  }
  mockSavedSettingsUpdate = settingsUpdate;

  Object.assign(mockSettings, settingsUpdate);
}

export function sharedBeforeAll() {
  // set up mocks
  vi.spyOn(ApiClientWrapper.api, 'getUser').mockImplementation(mockGetUser);
  vi.spyOn(ApiClientWrapper.api, 'getUsers').mockImplementation(mockGetUsers);
  vi.spyOn(ApiClientWrapper.api, 'authToken').mockImplementation(mockAuthToken);
  vi.spyOn(ApiClientWrapper.api, 'authRefresh').mockImplementation(mockAuthRefresh);
  vi.spyOn(ApiClientWrapper.api, 'authLogout').mockImplementation(mockAuthLogout);
  vi.spyOn(ApiClientWrapper.api, 'createUser').mockImplementation(mockCreateUser);
  vi.spyOn(ApiClientWrapper.api, 'updateUser').mockImplementation(mockUpdateUser);
  vi.spyOn(ApiClientWrapper.api, 'partialUpdateUser').mockImplementation(mockPartialUpdateUser);
  vi.spyOn(ApiClientWrapper.api, 'deleteUser').mockImplementation(mockDeleteUser);
  vi.spyOn(ApiClientWrapper.api, 'getServiceBody').mockImplementation(mockGetServiceBody);
  vi.spyOn(ApiClientWrapper.api, 'getServiceBodies').mockImplementation(mockGetServiceBodies);
  vi.spyOn(ApiClientWrapper.api, 'createServiceBody').mockImplementation(mockCreateServiceBody);
  vi.spyOn(ApiClientWrapper.api, 'updateServiceBody').mockImplementation(mockUpdateServiceBody);
  vi.spyOn(ApiClientWrapper.api, 'deleteServiceBody').mockImplementation(mockDeleteServiceBody);
  vi.spyOn(ApiClientWrapper.api, 'getServiceBodyEditors').mockImplementation(mockGetServiceBodyEditors);
  vi.spyOn(ApiClientWrapper.api, 'getFormat').mockImplementation(mockGetFormat);
  vi.spyOn(ApiClientWrapper.api, 'getFormats').mockImplementation(mockGetFormats);
  vi.spyOn(ApiClientWrapper.api, 'createFormat').mockImplementation(mockCreateFormat);
  vi.spyOn(ApiClientWrapper.api, 'updateFormat').mockImplementation(mockUpdateFormat);
  vi.spyOn(ApiClientWrapper.api, 'deleteFormat').mockImplementation(mockDeleteFormat);
  vi.spyOn(ApiClientWrapper.api, 'getMeeting').mockImplementation(mockGetMeeting);
  vi.spyOn(ApiClientWrapper.api, 'getMeetings').mockImplementation(mockGetMeetings);
  vi.spyOn(ApiClientWrapper.api, 'createMeeting').mockImplementation(mockCreateMeeting);
  vi.spyOn(ApiClientWrapper.api, 'updateMeeting').mockImplementation(mockUpdateMeeting);
  vi.spyOn(ApiClientWrapper.api, 'deleteMeeting').mockImplementation(mockDeleteMeeting);
  vi.spyOn(ApiClientWrapper.api, 'getMeetingChanges').mockImplementation(mockGetMeetingChanges);
  vi.spyOn(ApiClientWrapper.api, 'getLaravelLog').mockImplementation(mockGetLaravelLog);
  vi.spyOn(ApiClientWrapper.api, 'getSettings').mockImplementation(mockGetSettings);
  vi.spyOn(ApiClientWrapper.api, 'updateSettings').mockImplementation(mockUpdateSettings);
  Element.prototype.animate = vi.fn().mockReturnValue({
    finished: Promise.resolve(),
    cancel: vi.fn(),
    startTime: null,
    currentTime: null
  });

  HTMLElement.prototype.showPopover = vi.fn(function mock(this: HTMLElement) {
    this.style.display = 'block';
    this.setAttribute('data-popover-open', 'true');
    // Dispatch events synchronously to avoid timing issues
    this.dispatchEvent(new Event('beforetoggle', { bubbles: true }));
    this.dispatchEvent(new Event('toggle', { bubbles: true }));
  });

  HTMLElement.prototype.hidePopover = vi.fn(function mock(this: HTMLElement) {
    this.style.display = 'none';
    this.removeAttribute('data-popover-open');
    this.dispatchEvent(new Event('beforetoggle', { bubbles: true }));
    this.dispatchEvent(new Event('toggle', { bubbles: true }));
  });

  // TODO (perhaps): keep an eye out for tests that rely on the returnValue property of HTMLDialogElement.
  // Would need to figure out what its value should be though ....
  HTMLDialogElement.prototype.showModal = vi.fn(function mock(this: HTMLDialogElement) {
    this.open = true;
  });

  HTMLDialogElement.prototype.show = vi.fn(function mock(this: HTMLDialogElement) {
    this.open = true;
    this.dispatchEvent(new Event('toggle', { bubbles: true }));
  });

  HTMLDialogElement.prototype.close = vi.fn(function mock(this: HTMLDialogElement) {
    this.open = false;
    this.dispatchEvent(new Event('toggle', { bubbles: true }));
  });
}

export function sharedBeforeEach() {
  mockSavedUserCreate = null;
  mockSavedUserUpdate = null;
  mockSavedUserUpdateId = null;
  mockSavedUserPartialUpdate = null;
  mockSavedUserPartialUpdateId = null;
  mockDeletedUserId = null;

  mockSavedServiceBodyCreate = null;
  mockSavedServiceBodyUpdate = null;
  mockDeletedServiceBodyId = null;

  mockSavedFormatCreate = null;
  mockSavedFormatUpdate = null;
  mockDeletedFormatId = null;

  mockSavedMeetingCreate = null;
  mockSavedMeetingUpdate = null;
  mockDeletedMeetingId = null;

  mockSavedSettingsUpdate = null;

  badUser = false;

  isDirty.set(false);
}

export async function sharedAfterEach() {
  // clean up - don't leave in a logged in state (will be a no-op if we aren't logged in at this point)
  await replace('/');
  await apiCredentials.logout();

  // Reset all stores to prevent data leakage between tests
  const { meetingsState } = await import('../stores/meetingsState');
  const { formatsState } = await import('../stores/formatsState');
  const { serviceBodiesState } = await import('../stores/serviceBodiesState');
  const { usersState } = await import('../stores/usersState');

  meetingsState.reset();
  formatsState.reset();
  serviceBodiesState.reset();
  usersState.reset();
}

// utility function to log in as a specific user, and optionally open the provided tab
export async function login(username: string, tab: string | null = null): Promise<UserEventInstance> {
  const user = userEvent.setup();
  render(App);
  await user.type(await screen.findByRole('textbox', { name: 'Username' }), username);
  await user.type(await screen.findByLabelText('Password'), findPassword(username));
  await user.click(await screen.findByRole('button', { name: 'Log In' }));
  if (tab) {
    await waitFor(
      async () => {
        const link = await screen.findByRole('link', { name: tab, hidden: true });
        await user.click(link);
      },
      { timeout: 10000 }
    );
  }
  return user;
}

// similar utility function for German
// Caution: if this is used, put the default language back to English after the test is run using afterEach
export async function loginDeutsch(username: string, tab: string | null = null): Promise<UserEventInstance> {
  const user = userEvent.setup();
  render(App);
  const select_lang: HTMLSelectElement = await screen.findByRole('combobox', { name: 'Select Language' });
  await userEvent.selectOptions(select_lang, ['Deutsch']);
  await user.type(await screen.findByRole('textbox', { name: 'Benutzername' }), username);
  await user.type(await screen.findByLabelText('Passwort'), findPassword(username));
  await user.click(await screen.findByRole('button', { name: 'Anmelden' }));
  if (tab) {
    await waitFor(
      async () => {
        const link = await screen.findByRole('link', { name: tab, hidden: true });
        await user.click(link);
      },
      { timeout: 10000 }
    );
  }
  return user;
}

export async function badLogin(username: string, tab: string | null = null): Promise<UserEventInstance> {
  badUser = true;
  return login(username, tab);
}
