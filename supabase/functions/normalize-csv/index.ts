import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const formData = await req.formData();
    const headers = JSON.parse(formData.get('headers') as string);
    const row = JSON.parse(formData.get('row') as string);

    // Normalize field names (case-insensitive)
    const normalizedRow = Object.keys(row).reduce((acc, key) => {
      acc[key.toLowerCase()] = row[key];
      return acc;
    }, {} as Record<string, any>);

    // Handle various name field formats
    let firstName = 
      normalizedRow['first name'] || 
      normalizedRow['firstname'] || 
      normalizedRow['fname'] ||
      normalizedRow['given name'] ||
      '';
      
    let lastName = 
      normalizedRow['last name'] || 
      normalizedRow['lastname'] || 
      normalizedRow['lname'] ||
      normalizedRow['surname'] ||
      normalizedRow['family name'] ||
      '';

    // If we have both first and last name, combine them
    let name = firstName && lastName 
      ? `${firstName} ${lastName}`
      : normalizedRow.name || 
        normalizedRow.fullname || 
        normalizedRow['full name'] ||
        'Blank';

    // If we only have full name, try to split it
    if (name !== 'Blank' && (!firstName || !lastName)) {
      const nameParts = name.split(' ');
      firstName = firstName || nameParts[0] || 'Blank';
      lastName = lastName || nameParts.slice(1).join(' ') || 'Blank';
    }

    const normalizedContact = {
      name,
      firstName: firstName || 'Blank',
      lastName: lastName || 'Blank',
      email: normalizedRow.email || 
             normalizedRow.emailaddress || 
             normalizedRow['email address'] || 
             'Blank',
      company: normalizedRow.company || 
              normalizedRow.organization || 
              normalizedRow.companyname || 
              'Blank',
      role: normalizedRow.role || 
            normalizedRow.position || 
            normalizedRow.title || 
            normalizedRow.jobtitle || 
            'Blank',
      profile: normalizedRow.profile || 
              normalizedRow.bio || 
              normalizedRow.about || 
              'Blank',
      notes: normalizedRow.notes || 'Blank',
    };

    return new Response(
      JSON.stringify(normalizedContact),
      { 
        headers: { 
          'Content-Type': 'application/json',
          ...corsHeaders
        } 
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }), 
      { 
        status: 400,
        headers: {
          'Content-Type': 'application/json',
          ...corsHeaders
        }
      }
    );
  }
});