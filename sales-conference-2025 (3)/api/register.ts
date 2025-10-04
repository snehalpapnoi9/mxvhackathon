// This file should be placed in the `api` directory at the root of your project.
// Vercel will automatically deploy this as a serverless function.

// Using `any` for req/res types to avoid needing `@vercel/node` dependency.
// Vercel's environment provides the necessary properties on these objects.

// --- Data Types and Constants ---
const requiredFields = ['firstName', 'lastName', 'email', 'phone', 'userName', 'password', 'branch', 'registrationTimestamp'];
const BRANCHES = ['Ahmedabad', 'Bangalore', 'Delhi NCR'];

// --- Validation Logic ---
const validatePayload = (payload: any): string[] => {
    const missingFields = requiredFields.filter(field => !payload[field]);
    if (missingFields.length > 0) {
        return [`Missing required fields: ${missingFields.join(', ')}`];
    }
    
    const errors: string[] = [];
    if (typeof payload.firstName !== 'string' || payload.firstName.trim().length < 2) errors.push('First name is too short.');
    if (typeof payload.lastName !== 'string' || payload.lastName.trim().length < 2) errors.push('Last name is too short.');
    if (typeof payload.userName !== 'string' || !/^[a-zA-Z0-9_]{3,20}$/.test(payload.userName)) errors.push('Username is invalid.');
    if (typeof payload.password !== 'string' || payload.password.length < 8) errors.push('Password must be at least 8 characters.');
    if (typeof payload.email !== 'string' || !/\S+@\S+\.\S+/.test(payload.email)) errors.push('A valid email is required.');
    if (typeof payload.phone !== 'string' || !/^\+\d{1,3}\d{10}$/.test(payload.phone)) errors.push('A valid phone number with country code is required.');
    if (!BRANCHES.includes(payload.branch)) errors.push('A valid branch must be selected.');
    if (isNaN(Date.parse(payload.registrationTimestamp))) errors.push('Invalid registration timestamp.');

    return errors;
};

// --- Main Handler ---
export default async function handler(req: any, res: any) {
    // Set CORS headers
    res.setHeader('Access-Control-Allow-Credentials', true);
    res.setHeader('Access-Control-Allow-Origin', '*'); // Or a specific origin
    res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }
    
    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');
        return res.status(405).json({ message: 'Method Not Allowed' });
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000); // 8-second timeout

    try {
        const body = req.body || {};
        
        // 1. Validate Payload
        const validationErrors = validatePayload(body);
        if (validationErrors.length > 0) {
            console.log('Validation failed:', validationErrors);
            return res.status(400).json({ message: validationErrors.join(' ') });
        }

        // 2. Prepare payloads
        const sanitizedData = {
            firstName: body.firstName.trim(),
            lastName: body.lastName.trim(),
            email: body.email.trim().toLowerCase(),
            phone: body.phone,
            userName: body.userName.trim(),
            password: body.password, // This will be sent to n8n, but not logged
            "branch/region": body.branch, // Map to n8n expected field name
            registrationTimestamp: body.registrationTimestamp,
        };

        const loggableData = { ...sanitizedData, password: '[REDACTED]' };
        
        // 3. Log sanitized payload for audit
        console.log('Received valid registration payload:', JSON.stringify(loggableData, null, 2));

        // 4. Forward to n8n webhook
        const n8nWebhookUrl = 'https://snehalpapnoi999.app.n8n.cloud/webhook/6330fd27-3583-4aca-a3e7-0913a3b1177f';
        console.log(`Forwarding registration for ${sanitizedData.email} to webhook...`);
        
        const n8nResponse = await fetch(n8nWebhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(sanitizedData),
            signal: controller.signal,
        });

        clearTimeout(timeoutId);

        // 5. Handle n8n response
        if (!n8nResponse.ok) {
            const responseText = await n8nResponse.text();
            console.error(`Upstream service returned status: ${n8nResponse.status}. Body: ${responseText}`);
            return res.status(502).json({ message: 'Failed to process registration. The automation service reported an error.' });
        }
        
        console.log(`Successfully forwarded registration for ${sanitizedData.email}.`);
        
        // 6. Send success response to the client
        const successData = { ...sanitizedData, password: '[REDACTED]' }; // Don't send password back
        return res.status(200).json({ status: 'success', data: successData });

    } catch (error: any) {
        clearTimeout(timeoutId);
        if (error.name === 'AbortError') {
            console.error('Webhook forwarding timed out after 8 seconds.');
            return res.status(504).json({ message: 'The registration service took too long to respond. Please try again.' });
        }
        console.error('An unexpected error occurred in /api/register:', error);
        return res.status(500).json({ message: 'An internal server error occurred.' });
    }
}