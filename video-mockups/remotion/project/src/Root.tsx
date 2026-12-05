import { Composition } from 'remotion';
import { Opening, OpeningNext } from './shots/Opening';
import { WelcomeSetup } from './shots/WelcomeSetup';
import { S08Refined } from './shots/S08Refined';
import { AccessToProgram } from './shots/AccessToProgram';
import { PlayfulHeadsUp, ProgramToPlayful } from './shots/ProgramToPlayful';
import { HeadsUpToTravel } from './shots/HeadsUpToTravel';
import { TravelToElevator } from './shots/TravelToElevator';
import { QuietRoomToDisplay } from './shots/QuietRoomToDisplay';
import { DisplayToLanguage } from './shots/DisplayToLanguage';
import { LanguageToAsk } from './shots/LanguageToAsk';
import { AskChiQuestionAndAnswer } from './shots/AskChiQuestionAndAnswer';
import { AskChiToMyPlan } from './shots/AskChiToMyPlan';
import { MyPlanToClosing } from './shots/MyPlanToClosing';
import { ClosingExcerpt } from './shots/ClosingGreeting';
import { DisplaySettings } from './shots/DisplaySettings';
import { RouteToQuietRoom } from './shots/RouteToQuietRoom';
import { ElevatorAlternate } from './shots/ElevatorRoute';
import { Fonts } from './components/Fonts';

export const Root = () => (
  <>
    <Fonts />
    <Composition id="S08Refined" component={S08Refined} durationInFrames={366} fps={30} width={1920} height={1080} />
    <Composition id="Opening" component={Opening} durationInFrames={300} fps={30} width={1920} height={1080} />
    <Composition id="OpeningNext" component={OpeningNext} durationInFrames={300} fps={30} width={1920} height={1080} />
    <Composition id="WelcomeSetup" component={WelcomeSetup} durationInFrames={300} fps={30} width={1920} height={1080} />
    <Composition id="WelcomeSetupExtended" component={WelcomeSetup} durationInFrames={450} fps={30} width={1920} height={1080} />
    <Composition id="AccessToProgram" component={AccessToProgram} durationInFrames={300} fps={30} width={1920} height={1080} />
    <Composition id="ProgramToPlayful" component={ProgramToPlayful} durationInFrames={300} fps={30} width={1920} height={1080} />
    <Composition id="PlayfulHeadsUp" component={PlayfulHeadsUp} durationInFrames={300} fps={30} width={1920} height={1080} />
    <Composition id="HeadsUpToTravel" component={HeadsUpToTravel} durationInFrames={300} fps={30} width={1920} height={1080} />
    <Composition id="TravelToElevator" component={TravelToElevator} durationInFrames={300} fps={30} width={1920} height={1080} />
    <Composition id="QuietRoomToDisplay" component={QuietRoomToDisplay} durationInFrames={300} fps={30} width={1920} height={1080} />
    <Composition id="DisplayToLanguage" component={DisplayToLanguage} durationInFrames={300} fps={30} width={1920} height={1080} />
    <Composition id="LanguageToAsk" component={LanguageToAsk} durationInFrames={300} fps={30} width={1920} height={1080} />
    <Composition id="AskChiQuestionAndAnswer" component={AskChiQuestionAndAnswer} durationInFrames={300} fps={30} width={1920} height={1080} />
    <Composition id="AskChiToMyPlan" component={AskChiToMyPlan} durationInFrames={300} fps={30} width={1920} height={1080} />
    <Composition id="MyPlanToClosing" component={MyPlanToClosing} durationInFrames={300} fps={30} width={1920} height={1080} />
    <Composition id="ClosingExcerpt" component={ClosingExcerpt} durationInFrames={300} fps={30} width={1920} height={1080} />
    <Composition id="DisplaySettings" component={DisplaySettings} durationInFrames={300} fps={30} width={1920} height={1080} />
    <Composition id="RouteToQuietRoom" component={RouteToQuietRoom} durationInFrames={300} fps={30} width={1920} height={1080} />
    <Composition id="ElevatorAlternate" component={ElevatorAlternate} durationInFrames={300} fps={30} width={1920} height={1080} />
  </>
);
