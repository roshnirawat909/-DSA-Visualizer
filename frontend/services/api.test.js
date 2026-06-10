import axios from 'axios';
import api, { setAuthToken, login } from './api';

// Mock axios to prevent actual network requests
jest.mock('axios', () => {
  const mAxiosInstance = {
    defaults: { headers: { common: {} } },
    interceptors: {
      response: { use: jest.fn() },
    },
    post: jest.fn(),
    get: jest.fn(),
  };
  return {
    create: jest.fn(() => mAxiosInstance),
  };
});

describe('API Service', () => {
  const mockedApi = axios.create();

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('setAuthToken sets the Authorization header when token is provided', () => {
    const token = 'test-token';
    setAuthToken(token);
    expect(mockedApi.defaults.headers.common['Authorization']).toBe(`Bearer ${token}`);
  });

  test('setAuthToken removes the Authorization header when token is empty', () => {
    setAuthToken(null);
    expect(mockedApi.defaults.headers.common['Authorization']).toBeUndefined();
  });

  test('login calls the correct endpoint and returns data', async () => {
    const mockResponse = { data: { token: '123', user: 'test' } };
    mockedApi.post.mockResolvedValueOnce(mockResponse);

    const result = await login('user', 'pass');

    expect(mockedApi.post).toHaveBeenCalledWith('/login', { username: 'user', password: 'pass' });
    expect(result).toEqual(mockResponse.data);
  });
});