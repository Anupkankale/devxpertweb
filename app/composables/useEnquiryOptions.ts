/** Choices offered by the contact form: the audiences we serve and the parts of the system. */
export function useEnquiryOptions() {
  return useAsyncData('enquiry-options', async () => {
    const pillars = await queryCollection('pillars').order('order', 'ASC').all()
    return {
      industries: ['Education / coaching', 'Retail / e-commerce', 'Other'],
      topics: ['The full system (all three)', ...pillars.map(p => p.title), 'Something else'],
    }
  })
}
