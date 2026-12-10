export class SummitInternalSpeakerModel {
    declare speakerName: string;
    declare fKSpeakerId: number;
    
    buildForm() {
    const {
      speakerName,
      fKSpeakerId
    } = this;

    return {
      speakerName: [speakerName],
      fKSpeakerId: [fKSpeakerId]
  }
}
}