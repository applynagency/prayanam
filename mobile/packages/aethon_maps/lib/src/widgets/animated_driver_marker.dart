import 'package:flutter/material.dart';
import 'package:aethon_core/aethon_core.dart';

class AnimatedDriverMarker extends StatelessWidget {
  const AnimatedDriverMarker({super.key, this.size = 48});

  final double size;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        color: AethonColors.primary.withValues(alpha: 0.2),
        shape: BoxShape.circle,
        border: Border.all(color: AethonColors.primary, width: 2),
      ),
      child: const Icon(Icons.two_wheeler, color: AethonColors.primary, size: 24),
    );
  }
}
