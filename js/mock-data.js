export const mockData = {
  volunteers: {
    colby: {
      id: 'colby', name: 'Colby Rhodes', role: 'volunteer',
      lat: 33.749, lon: -84.388, zip: '30301',
      equipment: ['mower', 'trimmer', 'edger', 'blower'],
      totalHours: 127, serviceCount: 48, joinDate: '2024-03-15',
      bio: 'Eagle Scout, loves helping neighbors'
    },
    mike: {
      id: 'mike', name: 'Mike Torres', role: 'volunteer',
      lat: 33.755, lon: -84.395, zip: '30308',
      equipment: ['mower', 'trimmer'],
      totalHours: 89, serviceCount: 34, joinDate: '2024-06-01',
      bio: 'Retired firefighter, keeps active by volunteering'
    },
    springer: {
      id: 'springer', name: 'Springer Davis', role: 'volunteer',
      lat: 33.742, lon: -84.378, zip: '30312',
      equipment: ['mower', 'blower'],
      totalHours: 56, serviceCount: 21, joinDate: '2024-09-10',
      bio: 'College student, weekend warrior'
    },
    suzette: {
      id: 'suzette', name: 'Suzette Kim', role: 'volunteer',
      lat: 33.761, lon: -84.401, zip: '30309',
      equipment: ['mower', 'trimmer', 'edger'],
      totalHours: 203, serviceCount: 78, joinDate: '2023-11-20',
      bio: 'Community organizer and master gardener'
    }
  },

  clients: {
    margaret: {
      id: 'margaret', name: 'Margaret Wilson', age: 82,
      lat: 33.751, lon: -84.390, zip: '30301',
      address: '142 Peachtree Circle',
      lawnDescription: 'Medium front yard with flower beds along walkway. Backyard has gentle slope.',
      etiquetteScore: 92, active: true
    },
    harold: {
      id: 'harold', name: 'Harold Chen', age: 76,
      lat: 33.758, lon: -84.385, zip: '30308',
      address: '88 Magnolia Ave',
      lawnDescription: 'Large corner lot. Two oak trees in front. Chain-link fence around back.',
      etiquetteScore: 78, active: true
    },
    betty: {
      id: 'betty', name: 'Betty Johnson', age: 88,
      lat: 33.744, lon: -84.372, zip: '30312',
      address: '305 Elm Street',
      lawnDescription: 'Small front lawn, narrow side strip. Garden gnomes - do not disturb.',
      etiquetteScore: 95, active: true
    },
    frank: {
      id: 'frank', name: 'Frank Morrison', age: 71,
      lat: 33.765, lon: -84.410, zip: '30309',
      address: '19 Cedar Blvd',
      lawnDescription: 'Steep front yard, flat backyard with shed. Watch for dog area in back corner.',
      etiquetteScore: 45, active: true
    },
    dorothy: {
      id: 'dorothy', name: 'Dorothy Barnes', age: 79,
      lat: 33.740, lon: -84.399, zip: '30310',
      address: '567 Maple Drive',
      lawnDescription: 'Standard suburban lot. Sprinkler heads along east edge.',
      etiquetteScore: 88, active: true
    },
    eugene: {
      id: 'eugene', name: 'Eugene Price', age: 84,
      lat: 33.753, lon: -84.376, zip: '30316',
      address: '401 Birch Lane',
      lawnDescription: 'Large property, mostly flat. Koi pond in backyard - stay 5ft away.',
      etiquetteScore: 55, active: false
    }
  },

  tasks: [
    {
      id: 'task-1', clientId: 'margaret', status: 'active',
      description: 'Weekly mow - front and back. Trim along walkway edges.',
      toolsNeeded: ['mower', 'trimmer'],
      team: ['colby', 'mike'],
      scheduledTime: '2026-03-14T09:00:00',
      createdAt: '2026-03-10T14:00:00',
      completedAt: null
    },
    {
      id: 'task-2', clientId: 'harold', status: 'active',
      description: 'Bi-weekly mow. Corner lot needs extra attention on street side.',
      toolsNeeded: ['mower', 'trimmer', 'edger'],
      team: ['suzette'],
      scheduledTime: '2026-03-15T10:00:00',
      createdAt: '2026-03-09T08:00:00',
      completedAt: null
    },
    {
      id: 'task-3', clientId: 'betty', status: 'new',
      description: 'First-time service. Small yard, should be quick. Be careful around garden ornaments.',
      toolsNeeded: ['mower'],
      team: [],
      scheduledTime: null,
      createdAt: '2026-03-12T06:00:00',
      completedAt: null
    },
    {
      id: 'task-4', clientId: 'frank', status: 'unclaimed',
      description: 'Overgrown yard needs heavy mow. May need multiple passes.',
      toolsNeeded: ['mower', 'trimmer', 'blower'],
      team: [],
      scheduledTime: null,
      createdAt: '2026-03-08T12:00:00',
      completedAt: null
    },
    {
      id: 'task-5', clientId: 'dorothy', status: 'new',
      description: 'Regular maintenance mow. Avoid sprinkler heads on east side.',
      toolsNeeded: ['mower', 'trimmer'],
      team: [],
      scheduledTime: null,
      createdAt: '2026-03-11T16:00:00',
      completedAt: null
    },
    {
      id: 'task-6', clientId: 'margaret', status: 'completed',
      description: 'Spring cleanup - heavy mow after winter.',
      toolsNeeded: ['mower', 'trimmer', 'blower'],
      team: ['colby', 'springer'],
      scheduledTime: '2026-03-01T09:00:00',
      createdAt: '2026-02-25T10:00:00',
      completedAt: '2026-03-01T11:30:00'
    },
    {
      id: 'task-7', clientId: 'harold', status: 'completed',
      description: 'Regular bi-weekly mow.',
      toolsNeeded: ['mower', 'edger'],
      team: ['mike', 'suzette'],
      scheduledTime: '2026-03-01T14:00:00',
      createdAt: '2026-02-26T09:00:00',
      completedAt: '2026-03-01T16:00:00'
    },
    {
      id: 'task-8', clientId: 'eugene', status: 'new',
      description: 'Large property needs full service. Mind the koi pond.',
      toolsNeeded: ['mower', 'trimmer', 'edger'],
      team: [],
      scheduledTime: null,
      createdAt: '2026-03-11T10:00:00',
      completedAt: null
    }
  ],

  chatMessages: {
    'task-1': [
      { id: 'msg-1', sender: 'colby', text: 'Hey Mike, I\'ll bring the mower. Can you handle trimming?', timestamp: '2026-03-12T08:00:00' },
      { id: 'msg-2', sender: 'mike', text: 'Sounds good! I\'ll grab my trimmer. Should we start at 9?', timestamp: '2026-03-12T08:05:00' },
      { id: 'msg-3', sender: 'colby', text: 'Perfect. Margaret mentioned the flower beds need extra care this time.', timestamp: '2026-03-12T08:10:00' },
      { id: 'msg-4', sender: 'mike', text: 'Got it. I\'ll be careful around them. See you Saturday!', timestamp: '2026-03-12T08:15:00' }
    ],
    'task-2': [
      { id: 'msg-5', sender: 'suzette', text: 'Taking this one solo. Harold\'s corner lot is a workout but I enjoy it.', timestamp: '2026-03-11T14:00:00' }
    ]
  },

  chatExpiry: {
    'task-1': '2026-03-15T09:00:00',
    'task-2': '2026-03-16T10:00:00'
  },

  hazardMarkers: {
    'margaret': [
      { id: 'hz-1', x: 25, y: 60, type: 'sprinkler', label: 'Sprinkler head', addedBy: 'colby' },
      { id: 'hz-2', x: 70, y: 45, type: 'root', label: 'Tree root bump', addedBy: 'mike' }
    ],
    'harold': [
      { id: 'hz-3', x: 15, y: 75, type: 'hole', label: 'Low spot - holds water', addedBy: 'suzette' },
      { id: 'hz-4', x: 60, y: 85, type: 'wire', label: 'Buried cable marker', addedBy: 'suzette' }
    ],
    'frank': [
      { id: 'hz-5', x: 80, y: 80, type: 'pet', label: 'Dog area - waste possible', addedBy: 'colby' },
      { id: 'hz-6', x: 30, y: 30, type: 'slope', label: 'Steep grade - mow across', addedBy: 'colby' },
      { id: 'hz-7', x: 50, y: 90, type: 'object', label: 'Low-hanging branch', addedBy: 'mike' }
    ]
  },

  privateNotes: {
    'margaret': [
      { id: 'pn-1', author: 'colby', text: 'Margaret always offers lemonade - very kind. Prefers we come before noon.', timestamp: '2026-02-20T10:00:00' },
      { id: 'pn-2', author: 'suzette', text: 'Her granddaughter visits Saturdays - try to finish before 11am.', timestamp: '2026-03-01T12:00:00' }
    ],
    'harold': [
      { id: 'pn-3', author: 'suzette', text: 'Harold can be particular about mowing direction. Always go north-south on the front.', timestamp: '2026-02-15T14:00:00' }
    ],
    'frank': [
      { id: 'pn-4', author: 'colby', text: 'Frank has gotten aggressive twice about how the edges were done. Document everything.', timestamp: '2026-01-20T16:00:00' },
      { id: 'pn-5', author: 'mike', text: 'Complained to me about the trimming pattern. Admin should review.', timestamp: '2026-02-10T11:00:00' }
    ]
  },

  scores: {
    margaret: { score: 92, violations: [{ rule: 'Late cancellation', points: -5, date: '2025-12-15' }, { rule: 'Minor complaint', points: -3, date: '2025-11-01' }] },
    harold: { score: 78, violations: [{ rule: 'Rude to volunteer', points: -10, date: '2026-01-20' }, { rule: 'Late cancellation', points: -5, date: '2026-02-01' }, { rule: 'Unreasonable demand', points: -7, date: '2025-10-15' }] },
    betty: { score: 95, violations: [{ rule: 'Late cancellation', points: -5, date: '2025-09-20' }] },
    frank: { score: 45, violations: [{ rule: 'Verbal aggression', points: -20, date: '2026-01-20' }, { rule: 'Rude to volunteer', points: -10, date: '2026-02-10' }, { rule: 'Unreasonable demand', points: -7, date: '2025-12-05' }, { rule: 'Property damage claim (false)', points: -15, date: '2025-11-15' }, { rule: 'Late cancellation', points: -3, date: '2025-10-01' }] },
    dorothy: { score: 88, violations: [{ rule: 'Late cancellation', points: -5, date: '2026-01-10' }, { rule: 'Minor complaint', points: -3, date: '2025-08-20' }, { rule: 'Schedule change last minute', points: -4, date: '2025-11-30' }] },
    eugene: { score: 55, violations: [{ rule: 'Verbal aggression', points: -20, date: '2026-02-01' }, { rule: 'Rude to volunteer', points: -10, date: '2026-01-15' }, { rule: 'Unreasonable demand', points: -7, date: '2025-12-20' }, { rule: 'Property damage claim (false)', points: -8, date: '2025-11-01' }] }
  },

  etiquetteStatus: {
    margaret: { confirmed: true, confirmedAt: '2026-01-15T10:00:00' },
    harold: { confirmed: true, confirmedAt: '2026-01-20T14:00:00' },
    betty: { confirmed: true, confirmedAt: '2025-12-10T09:00:00' },
    frank: { confirmed: false, confirmedAt: null },
    dorothy: { confirmed: true, confirmedAt: '2026-02-05T11:00:00' },
    eugene: { confirmed: false, confirmedAt: null }
  }
};
