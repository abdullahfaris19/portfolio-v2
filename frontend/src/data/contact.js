export const inquiryTypes = [
  {
    value: 'internship',
    label: 'Internship Opportunity',
  },
  {
    value: 'employment',
    label: 'Job Opportunity',
  },
  {
    value: 'freelance',
    label: 'Freelance Project',
  },
  {
    value: 'collaboration',
    label: 'Collaboration',
  },
  {
    value: 'general',
    label: 'General Inquiry',
  },
  {
    value: 'other',
    label: 'Other',
  },
]

export const initialContactValues = {
  name: '',
  email: '',
  inquiryType: '',
  subject: '',
  message: '',
}

export const contactLimits = {
  name: {
    min: 2,
    max: 80,
  },
  email: {
    max: 254,
  },
  subject: {
    min: 5,
    max: 150,
  },
  message: {
    min: 20,
    max: 2000,
  },
}