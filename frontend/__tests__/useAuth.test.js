import React from 'react';
import { render, act } from '@testing-library/react';
import { useAuth } from '../hooks/useAuth';
import * as api from '../services/api';

// helpers to manipulate localStorage in tests
const localStorageMock = (() => {
  let store = {};
  return {
    getItem: (key) => store[key] || null,
    setItem: (key, val) => { store[key] = val.toString(); },
    removeItem: (key) => { delete store[key]; },
    clear: () => { store = {}; }
  };
})();

Object.defineProperty(window, 'localStorage', { value: localStorageMock });

jest.mock('../services/api');

describe('useAuth hook', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.localStorage.clear();
  });

  function setup() {
    const ref = React.createRef();
    function Test() {
      ref.current = useAuth();
      return null;
    }
    render(<Test />);
    return { result: ref };
  }

  it('initializes with default values', () => {
    const { result } = setup();
    expect(result.current.user).toBe(null);
    expect(result.current.token).toBe('');
    expect(result.current.history).toEqual([]);
  });

  it('login updates user, token and history', async () => {
    const fakeUser = { id: 'u1', name: 'alice' };
    const fakeToken = 'token123';
    const fakeHistory = [{ algorithm: 'foo', result: {} }];

    api.login.mockResolvedValue({ user: fakeUser, token: fakeToken });
    api.getHistory.mockResolvedValue(fakeHistory);
    api.getMe.mockResolvedValue({ user: fakeUser });

    const { result } = setup();

    await act(async () => {
      await result.current.login('alice', 'pw');
    });

    expect(api.login).toHaveBeenCalledWith('alice', 'pw');
    expect(result.current.user).toEqual(fakeUser);
    expect(result.current.token).toBe(fakeToken);
    expect(result.current.history).toEqual(fakeHistory);
    expect(window.localStorage.getItem('dsa-token')).toBe(fakeToken);
  });

  it('logout clears user and token', () => {
    const { result } = setup();

    act(() => {
      result.current.logout();
    });

    expect(result.current.user).toBe(null);
    expect(result.current.token).toBe('');
    expect(window.localStorage.getItem('dsa-token')).toBeNull();
  });

  it('saveHistory updates local history and calls postHistory when logged in', async () => {
    const fakeEntry = { algorithm: 'test', result: {} };
    const fakeUser = { id: 'u1', name: 'bob' };
    const fakeToken = 'tkn';

    // mock login response to set user and token
    api.login.mockResolvedValue({ user: fakeUser, token: fakeToken });
    api.getHistory.mockResolvedValue([]);
    api.postHistory.mockResolvedValue({ entry: { ...fakeEntry, shareId: 's1' } });

    const { result } = setup();

    // perform login so hook has a user
    await act(async () => {
      await result.current.login('bob', 'pw');
    });

    await act(async () => {
      await result.current.saveHistory(fakeEntry);
    });

    expect(api.postHistory).toHaveBeenCalledWith(fakeEntry);
    expect(result.current.history[0].shareId).toBe('s1');
  });
});
