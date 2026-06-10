import React from 'react';
import { render, act } from '@testing-library/react';
import { useAnimation } from '../hooks/useAnimation';
import * as api from '../services/api';

jest.mock('../services/api');

describe('useAnimation hook', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  function setup(saveHistory) {
    const ref = React.createRef();
    function Test() {
      ref.current = useAnimation(saveHistory);
      return null;
    }
    render(<Test />);
    return { result: ref };
  }

  it('initial state is correct', () => {
    const { result } = setup();
    expect(result.current.algorithm).toBe('');
    expect(result.current.result).toBe(null);
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBe(null);
  });

  it('generate sets result and loading flags and calls saveHistory', async () => {
    const fakeRes = { steps: [] };
    api.generateAnimation.mockResolvedValue(fakeRes);
    const saveHistory = jest.fn();

    const { result } = setup(saveHistory);

    await act(async () => {
      await result.current.generate('algo');
    });

    expect(api.generateAnimation).toHaveBeenCalledWith('algo');
    expect(result.current.result).toEqual(fakeRes);
    expect(result.current.loading).toBe(false);
    expect(saveHistory).toHaveBeenCalledWith({ algorithm: 'algo', result: fakeRes, timestamp: expect.any(Number) });
  });

  it('generate handles errors', async () => {
    api.generateAnimation.mockRejectedValue({ response: { data: { error: 'fail' } } });
    const { result } = setup();

    await act(async () => {
      await result.current.generate('algo');
    });

    expect(result.current.error).toBe('fail');
    expect(result.current.loading).toBe(false);
  });
});