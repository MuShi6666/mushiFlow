import { createContext, useContext } from 'react';

const FlowContext = createContext(null);

export const useFlowContext = () => useContext(FlowContext);

export default FlowContext;
