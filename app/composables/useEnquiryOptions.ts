/** Topic for booking a call: the form then also asks for a number and a good time. */
export const CALL_TOPIC = 'Book a discovery call'

/** Choices offered by the contact form: the type of business and the services. */
export function useEnquiryOptions() {
  return useAsyncData('enquiry-options', async () => {
    const pillars = await queryCollection('pillars').order('order', 'ASC').all()
    return {
      industries: ['Professional services', 'Retail / e-commerce', 'Education', 'Manufacturing', 'Other'],
      topics: [...pillars.map(p => p.title), 'All three together', 'SEO & marketing support', CALL_TOPIC, 'Something else'],
    }
  })
}
