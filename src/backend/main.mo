import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Array "mo:core/Array";
import Principal "mo:core/Principal";

import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  // Type definitions
  public type Lesson = {
    id : Nat;
    title : Text;
  };

  public type Section = {
    id : Nat;
    lessonId : Nat;
    title : Text;
    content : Text;
  };

  public type Quiz = {
    id : Nat;
    lessonId : Nat;
    questions : [Question];
  };

  public type Question = {
    prompt : Text;
    options : [Text];
    correctAnswerIndex : Nat;
  };

  public type QuizAttempt = {
    score : Nat;
    passed : Bool;
    lessonId : Nat;
  };

  public type Badge = {
    name : Text;
  };

  public type Alert = {
    childPrincipal : Principal;
    childName : Text;
    lessonId : Nat;
    lessonTitle : Text;
    score : Nat;
    passed : Bool;
  };

  public type ParentProfileView = {
    name : Text;
    pairedChildren : [Principal];
    alerts : [Alert];
  };

  public type ChildProfileView = {
    name : Text;
    points : Nat;
    badges : [Badge];
    completedLessons : [Nat];
    quizAttempts : [QuizAttempt];
    parentPrincipal : ?Principal;
  };

  public type UserProfileView = {
    #parent : ParentProfileView;
    #child : ChildProfileView;
  };

  public type ChildProgressSummary = {
    principal : Principal;
    name : Text;
    points : Nat;
    badges : [Badge];
    completedLessons : [Nat];
    quizAttempts : [QuizAttempt];
  };

  // Internal types for persistent state
  type ParentProfile = {
    name : Text;
    pairedChildren : [Principal];
    alerts : [Alert];
  };

  type ChildProfile = {
    name : Text;
    points : Nat;
    badges : [Badge];
    completedLessons : [Nat];
    quizAttempts : [QuizAttempt];
    parentPrincipal : ?Principal;
  };

  public type UserProfile = {
    #parent : ParentProfile;
    #child : ChildProfile;
  };

  // State management
  var lessons : [Lesson] = [];
  var sections : [Section] = [];
  var quizzes : [Quiz] = [];

  let parentProfiles = Map.empty<Principal, ParentProfile>();
  let childProfiles = Map.empty<Principal, ChildProfile>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  func toParentProfileView(profile : ParentProfile) : ParentProfileView {
    {
      name = profile.name;
      pairedChildren = profile.pairedChildren;
      alerts = profile.alerts;
    };
  };

  func toChildProfileView(profile : ChildProfile) : ChildProfileView {
    {
      name = profile.name;
      points = profile.points;
      badges = profile.badges;
      completedLessons = profile.completedLessons;
      quizAttempts = profile.quizAttempts;
      parentPrincipal = profile.parentPrincipal;
    };
  };

  func toUserProfileView(profile : UserProfile) : UserProfileView {
    switch (profile) {
      case (#parent(p)) {
        #parent(toParentProfileView(p));
      };
      case (#child(c)) {
        #child(toChildProfileView(c));
      };
    };
  };

  public shared ({ caller }) func getCallerUserProfile() : async ?UserProfileView {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    switch (userProfiles.get(caller)) {
      case (?profile) { ?toUserProfileView(profile) };
      case (null) { null };
    };
  };

  public shared ({ caller }) func getUserProfile(user : Principal) : async ?UserProfileView {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view other user's profiles");
    };
    switch (userProfiles.get(user)) {
      case (?profile) { ?toUserProfileView(profile) };
      case (null) { null };
    };
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };

    userProfiles.add(caller, profile);

    switch (profile) {
      case (#parent(p)) {
        parentProfiles.add(caller, p);
      };
      case (#child(c)) {
        childProfiles.add(caller, c);
      };
    };
  };

  public shared ({ caller }) func isParent() : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      return false;
    };
    switch (parentProfiles.get(caller)) {
      case (?_) { true };
      case (null) { false };
    };
  };

  public shared ({ caller }) func isChild() : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      return false;
    };
    switch (childProfiles.get(caller)) {
      case (?_) { true };
      case (null) { false };
    };
  };

  public shared ({ caller }) func getLessons() : async [Lesson] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view lessons");
    };
    lessons;
  };

  public shared ({ caller }) func getSections(lessonId : Nat) : async [Section] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view sections");
    };

    let filtered = sections.filter(func(section) { section.lessonId == lessonId });
    filtered;
  };

  public shared ({ caller }) func getQuiz(lessonId : Nat) : async ?Quiz {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view quizzes");
    };

    quizzes.find<Quiz>(func(quiz) { quiz.lessonId == lessonId });
  };

  public shared ({ caller }) func recordQuizAttempt(lessonId : Nat, score : Nat, passed : Bool) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can record quiz attempts");
    };

    let childProfile = switch (childProfiles.get(caller)) {
      case (?profile) { profile };
      case (null) { Runtime.trap("Only children can record quiz attempts") };
    };

    let newAttempt : QuizAttempt = {
      lessonId;
      score;
      passed;
    };

    let updatedAttempts = childProfile.quizAttempts.concat([newAttempt]);

    var updatedCompletedLessons = childProfile.completedLessons;
    if (passed) {
      let alreadyCompleted = childProfile.completedLessons.any(func(id) { id == lessonId });
      if (not alreadyCompleted) {
        updatedCompletedLessons := childProfile.completedLessons.concat([lessonId]);
      };
    };

    let updatedChildProfile : ChildProfile = {
      name = childProfile.name;
      points = childProfile.points;
      badges = childProfile.badges;
      completedLessons = updatedCompletedLessons;
      quizAttempts = updatedAttempts;
      parentPrincipal = childProfile.parentPrincipal;
    };

    childProfiles.add(caller, updatedChildProfile);

    switch (childProfile.parentPrincipal) {
      case (?parentPrincipal) {
        switch (parentProfiles.get(parentPrincipal)) {
          case (?parentProfile) {
            let lessonTitle = switch (lessons.find(func(l) { l.id == lessonId })) {
              case (?lesson) { lesson.title };
              case (null) { "Unknown Lesson" };
            };

            let alert : Alert = {
              childPrincipal = caller;
              childName = childProfile.name;
              lessonId;
              lessonTitle;
              score;
              passed;
            };

            let updatedAlerts = parentProfile.alerts.concat([alert]);

            let updatedParentProfile : ParentProfile = {
              name = parentProfile.name;
              pairedChildren = parentProfile.pairedChildren;
              alerts = updatedAlerts;
            };

            parentProfiles.add(parentPrincipal, updatedParentProfile);
          };
          case (null) {};
        };
      };
      case (null) {};
    };
  };

  public shared ({ caller }) func completeSection(lessonId : Nat, sectionId : Nat, pointsEarned : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can complete sections");
    };

    let childProfile = switch (childProfiles.get(caller)) {
      case (?profile) { profile };
      case (null) { Runtime.trap("Only children can complete sections") };
    };

    let updatedChildProfile : ChildProfile = {
      name = childProfile.name;
      points = childProfile.points + pointsEarned;
      badges = childProfile.badges;
      completedLessons = childProfile.completedLessons;
      quizAttempts = childProfile.quizAttempts;
      parentPrincipal = childProfile.parentPrincipal;
    };

    childProfiles.add(caller, updatedChildProfile);
  };

  public shared ({ caller }) func awardBadge(badgeName : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can receive badges");
    };

    let childProfile = switch (childProfiles.get(caller)) {
      case (?profile) { profile };
      case (null) { Runtime.trap("Only children can receive badges") };
    };

    let newBadge : Badge = { name = badgeName };
    let updatedBadges = childProfile.badges.concat([newBadge]);

    let updatedChildProfile : ChildProfile = {
      name = childProfile.name;
      points = childProfile.points;
      badges = updatedBadges;
      completedLessons = childProfile.completedLessons;
      quizAttempts = childProfile.quizAttempts;
      parentPrincipal = childProfile.parentPrincipal;
    };

    childProfiles.add(caller, updatedChildProfile);
  };

  public shared ({ caller }) func getParentAlerts() : async [Alert] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view alerts");
    };

    switch (parentProfiles.get(caller)) {
      case (?profile) { profile.alerts };
      case (null) { Runtime.trap("Only parents can view alerts") };
    };
  };

  public shared ({ caller }) func getPairedChildren() : async [Principal] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view paired children");
    };

    switch (parentProfiles.get(caller)) {
      case (?profile) { profile.pairedChildren };
      case (null) { Runtime.trap("Only parents can view paired children") };
    };
  };

  public shared ({ caller }) func getChildProgress(childPrincipal : Principal) : async ?ChildProfileView {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view child progress");
    };

    switch (parentProfiles.get(caller)) {
      case (?parentProfile) {
        let isParentOfChild = parentProfile.pairedChildren.any(func(p) { Principal.equal(p, childPrincipal) });
        if (not isParentOfChild) {
          Runtime.trap("Unauthorized: Can only view progress of your paired children");
        };
        switch (childProfiles.get(childPrincipal)) {
          case (?child) { ?toChildProfileView(child) };
          case (null) { null };
        };
      };
      case (null) { Runtime.trap("Only parents can view child progress") };
    };
  };

  public shared ({ caller }) func getAllChildrenProgress() : async [ChildProgressSummary] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view children progress");
    };

    let parentProfile = switch (parentProfiles.get(caller)) {
      case (?profile) { profile };
      case (null) { Runtime.trap("Only parents can view children progress") };
    };

    let filteredSummaries = parentProfile.pairedChildren.map(
      func(childPrincipal) {
        switch (childProfiles.get(childPrincipal)) {
          case (?childProfile) {
            ?{
              principal = childPrincipal;
              name = childProfile.name;
              points = childProfile.points;
              badges = childProfile.badges;
              completedLessons = childProfile.completedLessons;
              quizAttempts = childProfile.quizAttempts;
            };
          };
          case (null) { null };
        };
      }
    ).filter(
      func(summary) {
        switch (summary) {
          case (null) { false };
          case (?_) { true };
        };
      }
    ).map(
      func(optSummary) {
        switch (optSummary) {
          case (?summary) { summary };
          case (null) {
            Runtime.trap("Unexpected null in filtered summaries");
          };
        };
      }
    );

    filteredSummaries;
  };

  public shared ({ caller }) func pairChildWithParent(childPrincipal : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can pair children");
    };

    let parentProfile = switch (parentProfiles.get(caller)) {
      case (?profile) { profile };
      case (null) { Runtime.trap("Only parents can pair children") };
    };

    let childProfile = switch (childProfiles.get(childPrincipal)) {
      case (?profile) { profile };
      case (null) { Runtime.trap("Target user is not a child") };
    };

    let alreadyPaired = parentProfile.pairedChildren.any(func(p) { Principal.equal(p, childPrincipal) });
    if (alreadyPaired) {
      Runtime.trap("Child is already paired with this parent");
    };

    let updatedChildren = parentProfile.pairedChildren.concat([childPrincipal]);

    let updatedParentProfile : ParentProfile = {
      name = parentProfile.name;
      pairedChildren = updatedChildren;
      alerts = parentProfile.alerts;
    };

    parentProfiles.add(caller, updatedParentProfile);

    let updatedChildProfile : ChildProfile = {
      name = childProfile.name;
      points = childProfile.points;
      badges = childProfile.badges;
      completedLessons = childProfile.completedLessons;
      quizAttempts = childProfile.quizAttempts;
      parentPrincipal = ?caller;
    };

    childProfiles.add(childPrincipal, updatedChildProfile);
  };

  public shared ({ caller }) func addLesson(lesson : Lesson) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add lessons");
    };
    lessons := lessons.concat([lesson]);
  };

  public shared ({ caller }) func addSection(section : Section) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add sections");
    };
    sections := sections.concat([section]);
  };

  public shared ({ caller }) func addQuiz(quiz : Quiz) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add quizzes");
    };
    quizzes := quizzes.concat([quiz]);
  };
};
