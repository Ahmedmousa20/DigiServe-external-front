

// const { send, receive } = new InformativeInterceptor();

// @InterceptModel({ send, receive })
export class ForumModifyToggle {
   //  Group 3: event-date
  declare isDateChanged: boolean;
  declare isPlaceChanged: boolean;

 buildForm() {
    const { isDateChanged, isPlaceChanged } = this;
    return {
      isDateChanged: [isDateChanged],
      isPlaceChanged: [isPlaceChanged],
    };
  }
}
