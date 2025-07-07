import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Contact, ContactList, GeneratedEmail, EmailGenerationParams } from '../types';
import { generateEmail, normalizeRow } from '../services/api';
import { enrichContacts } from '../services/enrichmentApi';

interface ContactState {
  lists: ContactList[];
  emails: Record<string, GeneratedEmail>;
  userCompanyProfile: string;
  userProfile: string;
  userCallToAction: string;
  userCalendarLink: string;
  ignoredDuplicates: Set<string>; // Store ignored duplicate group IDs

  // List actions
  createList: (name: string, description: string) => string;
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
  generateEmails: (listId: string, contactIds: string[]) => Promise<void>;
  updateEmailParams: (contactId: string, params: Partial<EmailGenerationParams>) => void;
  regenerateEmail: (contactId: string) => Promise<void>;

  // User profile actions
  setUserProfile: (profile: string) => void;
  setUserCompanyProfile: (profile: string) => void;
  setUserCallToAction: (cta: string) => void;
  setUserCalendarLink: (link: string) => void;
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

      createList: (name, description) => {
        const id = `list-${Date.now()}`;
        set((state) => ({
          lists: [
            ...state.lists,
            {
              id,
              name,
              description: description,
              createdAt: new Date().toISOString(),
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
        set((state) => ({
          lists: state.lists.filter((list) => list.id !== id),
        }));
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
                contacts: [...list.contacts, ...contactsWithHistory],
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
        set((state) => ({
          lists: state.lists.map((list) => {
            if (list.id === listId) {
              return {
                ...list,
                contacts: list.contacts.filter((contact) => contact.id !== contactId),
              };
            }
            return list;
          }),
        }));
      },

      deleteContacts: (listId, contactIds) => {
        set((state) => ({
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
        }));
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

      // @TODO do not use this function
      enrichContactsInList: async (listId, contactIds) => {
        const { lists, userCompanyProfile, userProfile } = get();

        // Add validation for user profiles
        if (!userProfile.trim()) {
          throw new Error('Please set up your personal profile in Settings before enriching contacts');
        }

        if (!userCompanyProfile.trim()) {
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

        try {
          const enrichmentResults = await enrichContacts(selectedContacts);

          // Update contacts with enrichment data
          set((state) => ({
            lists: state.lists.map((list) => {
              if (list.id === listId) {
                return {
                  ...list,
                  contacts: list.contacts.map((contact) => {
                    const enrichmentData = enrichmentResults.find((result) => result.contactId === contact.id);

                    if (enrichmentData) {
                      return {
                        ...contact,
                        research: enrichmentData.research,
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
          throw new Error(`Failed to enrich contacts: ${error.message}`);
        }
      },

      generateEmails: async (listId, contactIds) => {
        const { lists, userCompanyProfile, userProfile } = get();

        // Add validation for user profiles
        if (!userProfile.trim()) {
          throw new Error('Please set up your personal profile in Settings before generating emails');
        }

        if (!userCompanyProfile.trim()) {
          throw new Error('Please set up your company profile in Settings before generating emails');
        }

        const list = lists.find((l) => l.id === listId);
        const listHeaders = Object.keys(list?.contacts[0] || {});
        console.log('list', list);
        console.log('listHeaders', listHeaders);

        if (!list) return;

        const selectedContacts = list.contacts.filter((contact) => contactIds.includes(contact.id));
        const normalizedSelectedContacts = await Promise.all(
          selectedContacts.map(async (contact) => {
            console.log('contact to normalize:', contact);
            return await normalizeRow(contact.id, listHeaders, Object.values(contact));
          }),
        );

        // @TODO: fix /summarize API call
        // const enrichedContactsResearch = await enrichContacts(
        //   normalizedSelectedContacts,
        //   userProfile,
        //   userCompanyProfile,
        // );

        for (const contact of normalizedSelectedContacts) {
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
            userCallToAction,
            userCalendarLink,
            prospectName: contact.name,
            prospectEmail: contact.email,
            prospectCompany: contact.company,
            prospectRole: contact.role,
            prospectProfile: contact.profile,
            prospectNotes: contact.notes,
          };

          try {
            const emailContent = await generateEmail(params);

            set((state) => ({
              emails: {
                ...state.emails,
                [contact.id]: {
                  contactId: contact.id,
                  emailContent,
                  lastGeneratedAt: new Date().toISOString(),
                  parameters: params,
                },
              },
            }));
          } catch (error) {
            throw new Error(`Failed to generate email for ${contact.name}: ${error.message}`);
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
                parameters: {
                  ...existingEmail.parameters,
                  ...params,
                },
              },
            },
          };
        });
      },

      regenerateEmail: async (contactId) => {
        const { emails, userCompanyProfile, userProfile } = get();

        // Add validation for user profiles
        if (!userProfile.trim()) {
          throw new Error('Please set up your personal profile in Settings before regenerating emails');
        }

        if (!userCompanyProfile.trim()) {
          throw new Error('Please set up your company profile in Settings before regenerating emails');
        }

        const emailData = emails[contactId];

        if (!emailData) return;

        try {
          const emailContent = await generateEmail(emailData.parameters);

          set((state) => ({
            emails: {
              ...state.emails,
              [contactId]: {
                ...emailData,
                parameters: updatedParams,
                emailContent,
                lastGeneratedAt: new Date().toISOString(),
              },
            },
          }));
        } catch (error) {
          throw new Error(`Failed to regenerate email: ${error.message}`);
        }
      },

      setUserProfile: (profile) => {
        set({ userProfile: profile });
      },

      setUserCompanyProfile: (profile) => {
        set({ userCompanyProfile: profile });
      },

      setUserCallToAction: (cta) => {
        set({ userCallToAction: cta });
      },

      setUserCalendarLink: (link) => {
        set({ userCalendarLink: link });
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
