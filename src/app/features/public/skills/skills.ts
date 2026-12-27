import { Component, computed, inject } from '@angular/core';
import { I18n } from '../../../core/i18n/i18n.service';
import { TECH_CATEGORIES } from '../../../core/models/skill.model';
import { SkillService } from '../../../core/services/skill.service';
import { SkillIcon } from '../../../shared/components/skill-icon/skill-icon';
import { State } from '../../../shared/components/state/state';

@Component({
  selector: 'app-skills',
  imports: [SkillIcon, State],
  templateUrl: './skills.html',
  styleUrl: './skills.scss',
})
export class Skills {
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly skills = inject(SkillService);

  protected readonly groups = computed(() =>
    TECH_CATEGORIES.map((category) => ({
      category,
      skills: (this.skills.value() ?? []).filter((skill) => skill.category === category),
    })).filter(({ skills }) => skills.length),
  );

  protected readonly personal = computed(() =>
    (this.skills.value() ?? []).filter(({ category }) => category === 'Personal'),
  );
}
