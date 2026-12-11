import React from 'react';
import { Composition, Still } from 'remotion';
import { AffichePost, AfficheStory } from './Affiche';
import { JourPost, JourStory } from './Jour';
import { Boutique } from './Boutique';
import { CoverBoutique, CoverPlanning, CoverTelethon } from './Covers';
import { Planning } from './Planning';
import { Telethon } from './Telethon';
import { FPS, H, P, TB, TT, W } from './theme';

export const Root: React.FC = () => (
  <>
    <Composition id="Planning" component={Planning} width={W} height={H} fps={FPS} durationInFrames={P.total} />
    <Composition id="Telethon" component={Telethon} width={W} height={H} fps={FPS} durationInFrames={TT.total} />
    <Composition id="Boutique" component={Boutique} width={W} height={H} fps={FPS} durationInFrames={TB.total} />
    <Composition id="CoverPlanning" component={CoverPlanning} width={W} height={H} fps={FPS} durationInFrames={1} />
    <Composition id="CoverTelethon" component={CoverTelethon} width={W} height={H} fps={FPS} durationInFrames={1} />
    <Composition id="CoverBoutique" component={CoverBoutique} width={W} height={H} fps={FPS} durationInFrames={1} />
    <Still id="AffichePost" component={AffichePost} width={W} height={1350} />
    <Still id="AfficheStory" component={AfficheStory} width={W} height={H} />
    <Still id="JourPost" component={JourPost} width={W} height={1350} defaultProps={{ day: 0 }} />
    <Still id="JourStory" component={JourStory} width={W} height={H} defaultProps={{ day: 0 }} />
  </>
);
