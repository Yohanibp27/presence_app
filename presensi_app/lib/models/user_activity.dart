// class UserActivity {
//   final int id;
//   final String title;
//   final String description;
//   final String createdAt;

//   UserActivity({
//     required this.id,
//     required this.title,
//     required this.description,
//     required this.createdAt,
//   });

//   factory UserActivity.fromJson(Map<String, dynamic> json) {
//     return UserActivity(
//       id: json['id'],
//       title: json['title'],
//       description: json['description'],
//       createdAt: json['createdAt'], // atau json['created_at']
//     );
//   }
// }

class UserActivity {
  final int id;
  final String type;
  final int userId;
  final String description;
  final String createdAt;

  UserActivity({
    required this.id,
    required this.type,
    required this.userId,
    required this.description,
    required this.createdAt,
  });

  factory UserActivity.fromJson(Map<String, dynamic> json) {
    return UserActivity(
      id: json['id'],
      userId: json['userId'],
      type: json['type'],
      description: json['description'],
      createdAt: json['createdAt'],
    );
  }
}
