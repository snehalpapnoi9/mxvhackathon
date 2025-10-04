import toast from 'react-hot-toast';

// This is a test webhook URL. In a real application, this would likely be an environment variable.
const N8N_WEBHOOK_URL = 'https://snehalpapnoi999.app.n8n.cloud/webhook/6330fd27-3583-4aca-a3e7-0913a3b1177f';

/**
 * Sends registration data to a webhook.
 * This is designed to work with toast.promise, so it throws on failure.
 */
export const sendRegistrationData = async (data: any): Promise<void> => {
  console.log('---SENDING REGISTRATION DATA TO WEBHOOK---');
  console.log('Webhook URL:', N8N_WEBHOOK_URL);
  console.log('Data to be sent:', data);

  const response = await fetch(N8N_WEBHOOK_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    console.error('Webhook submission failed:', response.status, errorBody);
    throw new Error('Failed to submit registration. The server responded with an error.');
  }
  
  console.log('---REGISTRATION DATA SENT SUCCESSFULLY---');
  // On success, toast.promise will show the success message.
  // We don't need to return anything, just not throw.
};


/**
 * Sends feedback data to a webhook.
 * This function handles its own success/error toasts.
 */
export const sendFeedbackData = async (data: any): Promise<void> => {
  console.log('---SENDING FEEDBACK DATA TO WEBHOOK---');
  console.log('Webhook URL:', N8N_WEBHOOK_URL);
  console.log('Data:', data);

  try {
    const response = await fetch(N8N_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
        const errorBody = await response.text();
        console.error('Feedback webhook submission failed:', response.status, errorBody);
        toast.error('Sorry, we couldn\'t submit your feedback right now.');
        return;
    }

    toast.success('Feedback submitted successfully!');
    console.log('---FEEDBACK DATA SENT SUCCESSFULLY---');
  } catch (error) {
    console.error('Error sending feedback to webhook:', error);
    toast.error('A network error occurred. Please check your connection and try again.');
  }
};