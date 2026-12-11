import {StyleTest} from './look/StyleTest';
import {StyleFrame, StyleFrameEp01} from './look/StyleFrame';
import {SetCheck} from './look/SetCheck';
import {Avatar2, Banner2, Watermark2} from './brand/Brand2';
import {Avatar3, Banner3, Watermark3, PoseTest3} from './brand/Brand3';
import {FaceSheet, MCSheet, HairSheet, MCLineup, CastSheet, RunSheet} from './look/FaceSheet';
import {HeroTest} from './thumbs/HeroTest';
import {ThumbEp01} from './thumbs/Ep01';
import {Composition, Still} from 'remotion';
import {Episode} from './Episode';
import {EpisodeVideo, calcMeta} from './engine/Render';
import testEp from '../episodes/test-casino/episode.json';
import {TOTAL, FPS} from './episode';
import {NameBoard} from './brand/NameBoard';
import {BNAvatar, BNBanner, BNLogo, BNSting, BNWatermark, BNWide, BrandBoard, SeriesCard, SeriesThumb} from './brand/BuffNerf';
import {Avatar, Banner, HeroSheet, Logo, Sting, Thumb, Watermark} from './brand/Brand';
export const Root = () => (
  <>
    <Composition id="Episode" component={EpisodeVideo as any} durationInFrames={300} fps={30} width={1920} height={1080} defaultProps={{episode: testEp as any}} calculateMetadata={calcMeta as any} />
    <Composition id="Short" component={EpisodeVideo as any} durationInFrames={300} fps={30} width={1080} height={1920} defaultProps={{episode: {...(testEp as any), format: 'short'}}} calculateMetadata={calcMeta as any} />
    <Composition id="Pilot" component={Episode} durationInFrames={TOTAL} fps={FPS} width={1920} height={1080} defaultProps={{captions: true}} />
    <Composition id="Sting" component={Sting} durationInFrames={75} fps={30} width={1920} height={1080} />
    <Still id="Avatar" component={Avatar} width={800} height={800} />
    <Still id="Banner" component={Banner} width={2560} height={1440} />
    <Still id="Logo" component={Logo} width={2000} height={800} />
    <Still id="LogoDark" component={Logo} width={2000} height={800} defaultProps={{dark: true}} />
    <Still id="Watermark" component={Watermark} width={150} height={150} />
    <Still id="HeroSheet" component={HeroSheet} width={1920} height={1080} />
    <Still id="BNAvatar" component={BNAvatar} width={800} height={800} />
    <Still id="BNBanner" component={BNBanner} width={2560} height={1440} />
    <Still id="BNLogo" component={BNLogo} width={2000} height={1000} />
    <Still id="BNLogoDark" component={BNLogo} width={2000} height={1000} defaultProps={{dark: true}} />
    <Still id="BNWide" component={BNWide} width={2200} height={500} />
    <Still id="BNWatermark" component={BNWatermark} width={150} height={150} />
    <Still id="BrandBoard" component={BrandBoard} width={1920} height={1080} />
    <Still id="ThumbBrain" component={SeriesThumb} width={1280} height={720} defaultProps={{k: 'brain'}} />
    <Still id="ThumbSocial" component={SeriesThumb} width={1280} height={720} defaultProps={{k: 'social'}} />
    <Still id="ThumbEra" component={SeriesThumb} width={1280} height={720} defaultProps={{k: 'era'}} />
    <Composition id="BNSting" component={BNSting} durationInFrames={72} fps={30} width={1920} height={1080} />
    <Composition id="CardBrain" component={SeriesCard} durationInFrames={60} fps={30} width={1920} height={1080} defaultProps={{k: 'brain', title: 'WHAT IF YOU HAD 500 IQ IN A CASINO?', ep: 'EPISODE 1'}} />
    <Composition id="CardSocial" component={SeriesCard} durationInFrames={60} fps={30} width={1920} height={1080} defaultProps={{k: 'social', title: 'WHAT IF YOU SAW EVERYONE’S RATING?', ep: 'EPISODE 1'}} />
    <Composition id="CardEra" component={SeriesCard} durationInFrames={60} fps={30} width={1920} height={1080} defaultProps={{k: 'era', title: 'WHAT IF YOUR PHONE WOKE UP IN 1985?', ep: 'EPISODE 1'}} />
    <Still id="NameBoard" component={NameBoard} width={1920} height={1080} />
    <Still id="Thumb" component={Thumb} width={1280} height={720} />
    <Still id="StyleTest" component={StyleTest} width={1920} height={1080} />
    <Still id="StyleFrame" component={StyleFrame} width={1920} height={1080} />
    <Still id="Avatar2" component={Avatar2} width={800} height={800} />
    <Still id="Banner2" component={Banner2} width={2560} height={1440} />
    <Still id="Watermark2" component={Watermark2} width={150} height={150} />
    <Still id="PoseTest3" component={PoseTest3} width={1920} height={1080} />
    <Still id="Avatar3" component={Avatar3} width={800} height={800} />
    <Still id="Banner3" component={Banner3} width={2560} height={1440} />
    <Still id="Watermark3" component={Watermark3} width={150} height={150} />
    <Still id="SetCheck" component={SetCheck} width={1920} height={1080} />
    <Still id="StyleFrameEp01" component={StyleFrameEp01} width={1920} height={1080} />
    <Still id="FaceSheet" component={FaceSheet} width={1920} height={1080} />
    <Still id="MCSheet" component={MCSheet} width={1920} height={1080} />
    <Still id="HairSheet" component={HairSheet} width={1920} height={1080} />
    <Still id="MCLineup" component={MCLineup} width={1920} height={1080} />
    <Still id="CastSheet" component={CastSheet} width={1920} height={1080} />
    <Still id="RunSheet" component={RunSheet} width={1920} height={1080} />
    <Still id="HeroTest" component={HeroTest} width={1920} height={1280} />
    <Still id="ThumbEp01" component={ThumbEp01} width={1280} height={720} />
  </>
);
