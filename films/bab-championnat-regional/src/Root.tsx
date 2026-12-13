import React from 'react';
import { Still } from 'remotion';
import { Carre, Story } from './Resultats';

export const Root: React.FC = () => (
  <>
    <Still id="Carre" component={Carre} width={1080} height={1080} />
    <Still id="Story" component={Story} width={1080} height={1920} />
  </>
);
