const ENV = {
  development: {
    API_BASE_URL: 'http://192.168.11.107:6005',
    PAYPAL_RECIPIENT_EMAIL: 'sb-7zody43715357@personal.example.com'
  },
  production: {
    API_BASE_URL: 'https://api.eduspace.com',
    PAYPAL_RECIPIENT_EMAIL: 'sb-7zody43715357@personal.example.com'
  }
};

const getEnvVars = () => {
  return ENV.development;
};

export default getEnvVars(); 