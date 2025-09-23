import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Contact, ContactList, GeneratedEmail, EmailGenerationParams, EnrichContactApiResponse } from '../types';
// import { generateEmail } from '../services/api';
// import { enrichContact } from '../services/enrichmentApi';
import { createAuthenticatedApiService } from '../services/authenticatedApiService';

interface ContactState {
  lists: ContactList[];
  emails: Record<string, GeneratedEmail>;
  ignoredDuplicates: Set<string>; // Store ignored duplicate group IDs
  userCompanyProfile: string;
  userProfile: string;
  userCallToAction: string;
  userCalendarLink: string;
  greetings: Array<{ id: string; name: string; content: string }>;
  callToActions: Array<{ id: string; name: string; content: string }>;
  generationProfiles: Array<{
    id: string;
    name: string;
    userName: string;
    userJobTitle: string;
    userCompanyProfile: string;
  }>;
  getToken: (() => Promise<string | null>) | null;

  // List actions
  createList: (name: string, description: string, tradeshowName: string) => string;
  updateList: (id: string, data: Partial<ContactList>) => void;
  deleteList: (id: string) => void;
  getList: (id: string) => ContactList | undefined;

  // Contact actions
  addContactsToList: (listId: string, contacts: Contact[]) => void;
  updateContact: (listId: string, contactId: string, data: Partial<Contact>) => void;
  deleteContact: (listId: string, contactId: string) => void;
  deleteContacts: (listId: string, contactIds: string[]) => void;
  mergeContacts: (primaryContactId: string, duplicateContactIds: string[]) => void;

  // Duplicate management
  ignoreDuplicateGroup: (groupId: string) => void;
  unignoreDuplicateGroup: (groupId: string) => void;
  isGroupIgnored: (groupId: string) => boolean;

  // Enrichment actions
  enrichContactsInList: (listId: string, contactIds: string[]) => Promise<void>;

  // Email actions
  generateEmails: (
    listId: string,
    contactIds: string[],
    selectedGreeting?: string,
    selectedCallToAction?: string,
    selectedGenerationProfile?: string,
  ) => Promise<void>;
  generatePreviewEmail: (
    listId: string,
    contactId: string,
    selectedGreeting?: string,
    selectedCallToAction?: string,
    selectedGenerationProfile?: string,
  ) => Promise<GeneratedEmail>;
  updateEmailParams: (contactId: string, params: Partial<EmailGenerationParams>) => void;
  regenerateEmail: (contactId: string) => Promise<void>;

  // User profile actions
  getUserProfile: () => string;
  getUserCompanyProfile: () => string;
  setUserProfile: (profile: string) => void;
  setUserCompanyProfile: (profile: string) => void;

  // Greeting actions
  addGreeting: (name: string, content: string) => void;
  updateGreeting: (id: string, name: string, content: string) => void;
  deleteGreeting: (id: string) => void;
  getGreetings: () => Array<{ id: string; name: string; content: string }>;

  // Call To Action actions
  addCallToAction: (name: string, content: string) => void;
  updateCallToAction: (id: string, name: string, content: string) => void;
  deleteCallToAction: (id: string) => void;
  getCallToActions: () => Array<{ id: string; name: string; content: string }>;

  // Generation Profile actions
  addGenerationProfile: (name: string, userName: string, userJobTitle: string, userCompanyProfile: string) => void;
  updateGenerationProfile: (
    id: string,
    name: string,
    userName: string,
    userJobTitle: string,
    userCompanyProfile: string,
  ) => void;
  deleteGenerationProfile: (id: string) => void;
  getGenerationProfiles: () => Array<{
    id: string;
    name: string;
    userName: string;
    userJobTitle: string;
    userCompanyProfile: string;
  }>;
  scrapeCompanyFromUrl: (url: string) => Promise<string>;

  // Token actions
  setTokenGetter: (getToken: () => Promise<string | null>) => void;
}

export const useContactStore = create<ContactState>()(
  persist(
    (set, get) => ({
      lists: [],
      emails: {},
      userCompanyProfile: '',
      userProfile: '',
      userCallToAction: '',
      userCalendarLink: '',
      ignoredDuplicates: new Set(),
      greetings: [
        {
          id: 'standard',
          name: 'Standard Brand Greeting',
          content: 'Hello [Name], I hope this message finds you well.',
        },
        // { id: 'asae', name: 'ASAE Greeting', content: 'Hi [Name], It was great meeting you at ASAE.' }
      ],
      callToActions: [
        {
          id: 'schedule-meeting',
          name: 'Schedule a Meeting',
          content: 'Would you be available for a brief call next week to discuss how we can help?',
        },
        {
          id: 'book-demo',
          name: 'Book a Demo',
          content: "I'd love to show you a quick demo of our solution. Are you free for a 15-minute call?",
        },
        {
          id: 'learn-more',
          name: 'Learn More',
          content: "I'd be happy to share more information about how we can support your goals.",
        },
      ],
      generationProfiles: [
        {
          id: 'default',
          name: 'Default Profile',
          userName: '',
          userJobTitle: '',
          userCompanyProfile: '',
        },
      ],

      getToken: null,
      createList: (name, tradeshowName, description) => {
        const id = `list-${Date.now()}`;
        set((state) => ({
          lists: [
            ...state.lists,
            {
              id,
              name,
              description: description,
              createdAt: new Date().toISOString(),
              tradeshowName,
              contacts: [],
            },
          ],
        }));
        return id;
      },

      updateList: (id, data) => {
        set((state) => ({
          lists: state.lists.map((list) => (list.id === id ? { ...list, ...data } : list)),
        }));
      },

      deleteList: (id) => {
        set((state) => {
          // Find the list to get all contact IDs
          const listToDelete = state.lists.find((list) => list.id === id);

          // Remove emails for all contacts in the deleted list
          const updatedEmails = { ...state.emails };
          if (listToDelete) {
            listToDelete.contacts.forEach((contact) => {
              delete updatedEmails[contact.id];
            });
          }

          return {
            lists: state.lists.filter((list) => list.id !== id),
            emails: updatedEmails,
          };
        });
      },

      getList: (id) => {
        return get().lists.find((list) => list.id === id);
      },

      addContactsToList: (listId, contacts) => {
        set((state) => ({
          lists: state.lists.map((list) => {
            if (list.id === listId) {
              return {
                ...list,
                contacts: [...list.contacts, ...contacts],
              };
            }
            return list;
          }),
        }));
      },

      updateContact: (listId, contactId, data) => {
        set((state) => ({
          lists: state.lists.map((list) => {
            if (list.id === listId) {
              return {
                ...list,
                contacts: list.contacts.map((contact) =>
                  contact.id === contactId ? { ...contact, ...data } : contact,
                ),
              };
            }
            return list;
          }),
        }));
      },

      deleteContact: (listId, contactId) => {
        set((state) => {
          // Remove email for the deleted contact
          const updatedEmails = { ...state.emails };
          delete updatedEmails[contactId];

          return {
            lists: state.lists.map((list) => {
              if (list.id === listId) {
                return {
                  ...list,
                  contacts: list.contacts.filter((contact) => contact.id !== contactId),
                };
              }
              return list;
            }),
            emails: updatedEmails,
          };
        });
      },

      deleteContacts: (listId, contactIds) => {
        set((state) => {
          // Remove emails for all deleted contacts
          const updatedEmails = { ...state.emails };
          contactIds.forEach((contactId) => {
            delete updatedEmails[contactId];
          });

          return {
            lists: state.lists.map((list) => {
              if (list.id === listId) {
                return {
                  ...list,
                  contacts: (() => {
                    if (!contactIds || contactIds.length === 0) return list.contacts;
                    const idSet = new Set(contactIds);
                    return list.contacts.filter((contact) => !idSet.has(contact.id));
                  })(),
                };
              }
              return list;
            }),
            emails: updatedEmails,
          };
        });
      },

      mergeContacts: (primaryContactId, duplicateContactIds) => {
        set((state) => {
          // Find the primary contact and its list
          let primaryContact: Contact | null = null;
          let primaryListId: string | null = null;
          let primaryListName: string | null = null;

          for (const list of state.lists) {
            const contact = list.contacts.find((c) => c.id === primaryContactId);
            if (contact) {
              primaryContact = contact;
              primaryListId = list.id;
              primaryListName = list.name;
              break;
            }
          }

          if (!primaryContact || !primaryListId || !primaryListName) return state;

          // Collect data from duplicate contacts to merge
          const duplicateContacts: (Contact & { listId: string; listName: string })[] = [];

          for (const list of state.lists) {
            for (const contactId of duplicateContactIds) {
              const contact = list.contacts.find((c) => c.id === contactId);
              if (contact) {
                duplicateContacts.push({
                  ...contact,
                  listId: list.id,
                  listName: list.name,
                });
              }
            }
          }

          // Create merged contact with original records
          const mergedContact: Contact = { ...primaryContact };

          // Store original records for expansion (including primary contact)
          const originalRecords = [
            { ...primaryContact, listId: primaryListId, listName: primaryListName },
            ...duplicateContacts,
          ];

          // Merge fields, preferring non-blank values
          duplicateContacts.forEach((duplicate) => {
            Object.keys(duplicate).forEach((key) => {
              if (
                key !== 'id' &&
                key !== 'listId' &&
                key !== 'listName' &&
                duplicate[key] &&
                duplicate[key] !== 'Blank'
              ) {
                if (!mergedContact[key] || mergedContact[key] === 'Blank') {
                  mergedContact[key] = duplicate[key];
                } else if (key === 'notes' && duplicate[key] !== mergedContact[key]) {
                  // Combine notes
                  mergedContact[key] = `${mergedContact[key]}\n\n[Merged]: ${duplicate[key]}`;
                } else if (key === 'profile' && duplicate[key] !== mergedContact[key]) {
                  // Combine profiles
                  mergedContact[key] = `${mergedContact[key]}\n\n[Additional]: ${duplicate[key]}`;
                }
              }
            });
          });

          // Add original records and merge metadata
          mergedContact.originalRecords = originalRecords;
          mergedContact.mergedFrom = duplicateContactIds;

          // Update lists: update primary contact and remove duplicates
          const updatedLists = state.lists.map((list) => {
            if (list.id === primaryListId) {
              // Update the primary contact
              return {
                ...list,
                contacts: list.contacts.map((contact) => (contact.id === primaryContactId ? mergedContact : contact)),
              };
            } else {
              // Remove duplicate contacts from other lists
              return {
                ...list,
                contacts: list.contacts.filter((contact) => !duplicateContactIds.includes(contact.id)),
              };
            }
          });

          // Clean up emails for deleted duplicate contacts
          const updatedEmails = { ...state.emails };
          duplicateContactIds.forEach((contactId) => {
            delete updatedEmails[contactId];
          });

          return {
            ...state,
            lists: updatedLists,
            emails: updatedEmails,
          };
        });
      },

      ignoreDuplicateGroup: (groupId) => {
        set((state) => ({
          ignoredDuplicates: new Set([...state.ignoredDuplicates, groupId]),
        }));
      },

      unignoreDuplicateGroup: (groupId) => {
        set((state) => {
          const newIgnored = new Set(state.ignoredDuplicates);
          newIgnored.delete(groupId);
          return { ignoredDuplicates: newIgnored };
        });
      },

      isGroupIgnored: (groupId) => {
        return get().ignoredDuplicates.has(groupId);
      },

      enrichContactsInList: async (listId, contactIds) => {
        const { lists, generationProfiles, getToken } = get();

        if (!getToken) {
          throw new Error('Authentication token getter not set. Please ensure you are logged in.');
        }

        const apiService = createAuthenticatedApiService(getToken);

        // Add validation for generation profiles
        if (!generationProfiles || generationProfiles.length === 0) {
          throw new Error('Please create a generation profile in Settings before enriching contacts');
        }

        const defaultProfile = generationProfiles[0];
        if (!defaultProfile.userName?.trim() || !defaultProfile.userJobTitle?.trim()) {
          throw new Error('Please set up your personal profile in Settings before enriching contacts');
        }

        if (!defaultProfile.userCompanyProfile?.trim()) {
          throw new Error('Please set up your company profile in Settings before enriching contacts');
        }

        const list = lists.find((l) => l.id === listId);

        if (!list) {
          throw new Error('Contact list not found');
        }

        const selectedContacts = list.contacts.filter((contact) => contactIds.includes(contact.id));

        if (selectedContacts.length === 0) {
          throw new Error('No contacts selected for enrichment');
        }

        const SUMMARIZE_RETRY_ATTEMPTS = 2;

        try {
          const summarizeRetryQueue: [Contact, number][] = [];
          // resolve each Promise individually
          const enrichmentResults: EnrichContactApiResponse[] = [];
          for (const contact of selectedContacts) {
            try {
              console.log('contact to enrich:', contact);
              await new Promise((resolve) => setTimeout(resolve, 250));
              const enrichmentResult = await apiService.enrichContact(contact);
              enrichmentResults.push(enrichmentResult);
            } catch (error) {
              console.error('Failed to enrich contact:', contact.id, error);
              summarizeRetryQueue.push([contact, SUMMARIZE_RETRY_ATTEMPTS]);
            }
          }

          while (summarizeRetryQueue.length > 0) {
            const retryItem = summarizeRetryQueue.shift();
            if (!retryItem) continue;
            const [contact, retriesLeft] = retryItem;
            console.log('retrying contact:', Object.entries(contact));
            console.log('retry attempts left:', retriesLeft);
            if (retriesLeft > 0) {
              try {
                await new Promise((resolve) => setTimeout(resolve, 250));
                const enrichmentResult = await apiService.enrichContact(contact);
                enrichmentResults.push(enrichmentResult);
              } catch (error) {
                console.error('Failed to enrich contact:', contact.id, error);
                summarizeRetryQueue.push([contact, retriesLeft - 1]);
              }
            }
          }

          // Update contacts with enrichment data
          set((state) => ({
            lists: state.lists.map((list) => {
              if (list.id === listId) {
                return {
                  ...list,
                  contacts: list.contacts.map((contact) => {
                    const enrichmentData = enrichmentResults.find((result) => result.contactId === contact.id);

                    if (enrichmentData) {
                      const currentProfile = contact.profile;
                      return {
                        ...contact,
                        // @TODO: research field is not used yet
                        // research: enrichmentData.research,
                        profile: enrichmentData.research + '. ' + currentProfile,
                      };
                    }

                    return contact;
                  }),
                };
              }
              return list;
            }),
          }));
        } catch (error) {
          console.error(`Failed to enrich contacts: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      },

      generatePreviewEmail: async (
        listId,
        contactId,
        selectedGreeting,
        selectedCallToAction,
        selectedGenerationProfile,
      ) => {
        const { lists, generationProfiles, greetings, callToActions, getToken } = get();

        if (!getToken) {
          throw new Error('Authentication token getter not set. Please ensure you are logged in.');
        }

        const apiService = createAuthenticatedApiService(getToken);

        // Get the selected generation profile or use the first one as default
        const profile = selectedGenerationProfile
          ? generationProfiles.find((p) => p.id === selectedGenerationProfile)
          : generationProfiles[0];

        if (!profile) {
          throw new Error('No generation profile found. Please create a profile in Settings.');
        }

        // Construct userProfile from userName and userJobTitle
        const userProfile = `${profile.userName || ''}, ${profile.userJobTitle || ''}`.trim();
        const userCompanyProfile = profile.userCompanyProfile;

        // Add validation for user profiles
        if (!userProfile || !userProfile.trim()) {
          throw new Error('Please set up your personal profile in Settings before generating emails');
        }

        if (!userCompanyProfile || !userCompanyProfile.trim()) {
          throw new Error('Please set up your company profile in Settings before generating emails');
        }

        const list = lists.find((l) => l.id === listId);
        if (!list) {
          throw new Error('Contact list not found');
        }

        const contact = list.contacts.find((c) => c.id === contactId);
        if (!contact) {
          throw new Error('Contact not found');
        }

        const params: EmailGenerationParams = {
          userCompanyProfile,
          userProfile,
          prospectName: contact.name,
          prospectEmail: contact.email,
          prospectCompany: contact.company,
          prospectRole: contact.role,
          prospectProfile: contact.profile,
          prospectNotes: contact.notes,
          tradeshowName: list.tradeshowName,
        };

        // Add selected greeting if provided
        if (selectedGreeting) {
          const greeting = greetings.find((g) => g.id === selectedGreeting);
          if (greeting) {
            params.selectedGreeting = greeting.content;
          }
        }

        // Add selected call to action if provided
        if (selectedCallToAction) {
          const cta = callToActions.find((c) => c.id === selectedCallToAction);
          if (cta) {
            params.selectedCallToAction = cta.content;
          }
        }

        try {
          const emailContent = await apiService.generateEmail(params);

          const generatedEmail: GeneratedEmail = {
            data: {
              contactId: contact.id,
              emailContent,
              lastGeneratedAt: new Date().toISOString(),
              parameters: params,
            },
          };

          return generatedEmail;
        } catch (error) {
          console.error(`Failed to generate preview email for ${contact.name}: ${error.message}`);
          throw error;
        }
      },

      generateEmails: async (listId, contactIds, selectedGreeting, selectedCallToAction, selectedGenerationProfile) => {
        // @TODO: add userCallToAction, userCalendarLink to email later
        // const { lists, userCompanyProfile, userProfile, userCallToAction, userCalendarLink } = get();
        const { lists, generationProfiles, greetings, callToActions, getToken } = get();

        if (!getToken) {
          throw new Error('Authentication token getter not set. Please ensure you are logged in.');
        }

        const apiService = createAuthenticatedApiService(getToken);

        // Get the selected generation profile or use the first one as default
        const profile = selectedGenerationProfile
          ? generationProfiles.find((p) => p.id === selectedGenerationProfile)
          : generationProfiles[0];

        if (!profile) {
          throw new Error('No generation profile found. Please create a profile in Settings.');
        }
        const { userCompanyProfile } = profile;

        const userProfile = `${profile.userName || ''}, ${profile.userJobTitle || ''}`.trim();

        // Add validation for user profiles
        if (!userProfile || !userProfile.trim()) {
          throw new Error('Please set up your personal profile in Settings before generating emails');
        }

        if (!userCompanyProfile || !userCompanyProfile.trim()) {
          throw new Error('Please set up your company profile in Settings before generating emails');
        }

        const list = lists.find((l) => l.id === listId);
        const listHeaders = Object.keys(list?.contacts[0] || {});
        console.log('list', list);
        console.log('listHeaders', listHeaders);

        if (!list) return;

        const selectedContacts = list.contacts.filter((contact) => contactIds.includes(contact.id));

        for (const contact of selectedContacts) {
          // @TODO: remove this after /summarize API call is fixed
          // Use enrichedNote if available, otherwise fall back to original notes
          // const notesToUse =
          //   contact.enrichedNote && contact.enrichedNote !== 'Blank' ? contact.enrichedNote : contact.notes;

          // @TODO: fix /summarize API call
          // if (contact.id in enrichedContactsResearch) {
          //   contact.notes += ',' + enrichedContactsResearch[contact.id].research;
          // }

          console.log('contact to generate email:', contact);
          const params: EmailGenerationParams = {
            userCompanyProfile,
            userProfile,
            prospectName: contact.name,
            prospectEmail: contact.email,
            prospectCompany: contact.company,
            prospectRole: contact.role,
            prospectProfile: contact.profile,
            prospectNotes: contact.notes,
            tradeshowName: list.tradeshowName,
          };

          // Add selected greeting if provided
          if (selectedGreeting) {
            const greeting = greetings.find((g) => g.id === selectedGreeting);
            if (greeting) {
              params.selectedGreeting = greeting.content;
            }
          }

          // Add selected call to action if provided
          if (selectedCallToAction) {
            const cta = callToActions.find((c) => c.id === selectedCallToAction);
            if (cta) {
              params.selectedCallToAction = cta.content;
            }
          }

          const generateEmailRetryQueue: [Contact, EmailGenerationParams, number][] = [];
          try {
            await new Promise((resolve) => setTimeout(resolve, 250));
            const emailContent = await apiService.generateEmail(params);

            console.log('!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!! emailcontent', emailContent);

            while (generateEmailRetryQueue.length > 0) {
              const retryItem = generateEmailRetryQueue.shift();
              if (!retryItem) continue;
              const [contact, params, retriesLeft] = retryItem;
              console.log('retrying generate email for contact:', contact.name);
              console.log('retry attempts left:', retriesLeft);
              if (retriesLeft > 0) {
                try {
                  await new Promise((resolve) => setTimeout(resolve, 250));
                  await apiService.generateEmail(params);
                } catch (error) {
                  console.error('Failed to generate email:', error);
                  generateEmailRetryQueue.push([contact, params, retriesLeft - 1]);
                }
              }
            }

            set((state) => ({
              emails: {
                ...state.emails,
                [contact.id]: {
                  data: {
                    contactId: contact.id,
                    emailContent,
                    lastGeneratedAt: new Date().toISOString(),
                    parameters: params,
                  },
                },
              },
            }));
          } catch (error) {
            console.error(
              `Failed to generate email for ${contact.name}: ${error instanceof Error ? error.message : 'Unknown error'}`,
            );
          }
        }
      },

      updateEmailParams: (contactId, params) => {
        set((state) => {
          const existingEmail = state.emails[contactId];
          if (!existingEmail) return state;

          return {
            emails: {
              ...state.emails,
              [contactId]: {
                ...existingEmail,
                data: {
                  ...existingEmail.data,
                  parameters: {
                    ...existingEmail.data.parameters,
                    ...params,
                  },
                },
              },
            },
          };
        });
      },

      regenerateEmail: async (contactId) => {
        const { emails, generationProfiles, getToken } = get();

        if (!getToken) {
          throw new Error('Authentication token getter not set. Please ensure you are logged in.');
        }

        const apiService = createAuthenticatedApiService(getToken);

        // Use the first generation profile as default for regeneration
        const profile = generationProfiles[0];
        if (!profile) {
          throw new Error('No generation profile found. Please create a profile in Settings.');
        }

        // Add validation for user profiles
        if (!profile.userName || !profile.userName.trim() || !profile.userJobTitle || !profile.userJobTitle.trim()) {
          throw new Error('Please set up your personal profile in Settings before regenerating emails');
        }

        if (!profile.userCompanyProfile || !profile.userCompanyProfile.trim()) {
          throw new Error('Please set up your company profile in Settings before regenerating emails');
        }

        const emailData = emails[contactId];

        if (!emailData) return;

        try {
          const emailContent = await apiService.generateEmail(emailData.data.parameters);
          set((state) => ({
            emails: {
              ...state.emails,
              [contactId]: {
                ...emailData,
                data: {
                  ...emailData.data,
                  emailContent,
                  lastGeneratedAt: new Date().toISOString(),
                },
              },
            },
          }));
        } catch (error) {
          console.error(`Failed to regenerate email: ${error instanceof Error ? error.message : 'Unknown error'}`);
          // Show user feedback for email regeneration failures
          throw error; // Re-throw to allow calling components to handle the error
        }
      },

      getUserProfile: () => {
        return get().userProfile;
      },

      getUserCompanyProfile: () => {
        return get().userCompanyProfile;
      },

      setUserProfile: (profile) => {
        set({ userProfile: profile });
      },

      setUserCompanyProfile: (profile) => {
        set({ userCompanyProfile: profile });
      },

      setUserCallToAction: (cta: string) => {
        set({ userCallToAction: cta });
      },

      setUserCalendarLink: (link: string) => {
        set({ userCalendarLink: link });
      },

      setTokenGetter: (getToken: () => Promise<string | null>) => {
        set({ getToken });
      },

      addGreeting: (name: string, content: string) => {
        const id = `greeting-${Date.now()}`;
        set((state) => ({
          greetings: [...state.greetings, { id, name, content }],
        }));
      },

      updateGreeting: (id: string, name: string, content: string) => {
        set((state) => ({
          greetings: state.greetings.map((greeting) =>
            greeting.id === id ? { ...greeting, name, content } : greeting,
          ),
        }));
      },

      deleteGreeting: (id: string) => {
        set((state) => ({
          greetings: state.greetings.filter((greeting) => greeting.id !== id),
        }));
      },

      getGreetings: () => {
        return get().greetings;
      },

      addCallToAction: (name: string, content: string) => {
        const id = `cta-${Date.now()}`;
        set((state) => ({
          callToActions: [...state.callToActions, { id, name, content }],
        }));
      },

      updateCallToAction: (id: string, name: string, content: string) => {
        set((state) => ({
          callToActions: state.callToActions.map((cta) => (cta.id === id ? { ...cta, name, content } : cta)),
        }));
      },

      deleteCallToAction: (id: string) => {
        set((state) => ({
          callToActions: state.callToActions.filter((cta) => cta.id !== id),
        }));
      },

      getCallToActions: () => {
        return get().callToActions;
      },

      addGenerationProfile: (name: string, userName: string, userJobTitle: string, userCompanyProfile: string) => {
        const id = `profile-${Date.now()}`;
        set((state) => ({
          generationProfiles: [...state.generationProfiles, { id, name, userName, userJobTitle, userCompanyProfile }],
        }));
      },

      updateGenerationProfile: (
        id: string,
        name: string,
        userName: string,
        userJobTitle: string,
        userCompanyProfile: string,
      ) => {
        set((state) => ({
          generationProfiles: state.generationProfiles.map((profile) =>
            profile.id === id ? { ...profile, name, userName, userJobTitle, userCompanyProfile } : profile,
          ),
        }));
      },

      deleteGenerationProfile: (id: string) => {
        set((state) => ({
          generationProfiles: state.generationProfiles.filter((profile) => profile.id !== id),
        }));
      },

      getGenerationProfiles: () => {
        return get().generationProfiles;
      },

      scrapeCompanyFromUrl: async (url: string) => {
        // Import Open AI key
        const OPEN_AI_KEY = import.meta.env.VITE_OPEN_AI_KEY;

        if (!OPEN_AI_KEY) {
          throw new Error('Add your Open AI Key to the .env file, ex: VITE_OPEN_AI_KEY=abcdefghi');
        }

        try {
          const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${OPEN_AI_KEY}`,
            },
            body: JSON.stringify({
              model: 'gpt-4o-mini',
              messages: [
                {
                  role: 'system',
                  content:
                    'You are a helpful assistant that analyzes company websites and provides comprehensive company descriptions. Focus on what the company does, their values, and their product/service offerings with descriptions.',
                },
                {
                  role: 'user',
                  content: `Please visit this website: ${url} and provide a comprehensive company description that includes:
                  1. What the company does (main business/industry)
                  2. Their core values and mission
                  3. A detailed list of their products/services with descriptions
                  4. Their target market or customer base
                  
                  Format this as a professional company description that could be used for business outreach and email generation.`,
                },
              ],
              max_tokens: 1000,
              temperature: 0.7,
            }),
          });

          if (!response.ok) {
            throw new Error(`OpenAI API error: ${response.status} ${response.statusText}`);
          }

          const data = await response.json();
          return data.choices[0]?.message?.content || 'Unable to generate company description from the provided URL.';
        } catch (error) {
          console.error('Error scraping company information:', error);
          throw new Error(`Failed to analyze company website: ${error.message}`);
        }
      },
    }),
    {
      name: 'contact-email-storage',
      partialize: (state) => ({
        ...state,
        ignoredDuplicates: Array.from(state.ignoredDuplicates), // Convert Set to Array for persistence
      }),
      onRehydrateStorage: () => (state) => {
        if (state && Array.isArray(state.ignoredDuplicates)) {
          state.ignoredDuplicates = new Set(state.ignoredDuplicates); // Convert Array back to Set
        }
      },
    },
  ),
);
